<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Promotions\PromoteStudents;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PromotionRequest;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PromotionController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', SchoolClass::class);

        $years = AcademicYear::orderBy('name')->get();
        $source = $years->firstWhere('name', $request->string('source_year')->value()) ?? $years->first();
        $target = $years->firstWhere('name', $request->string('target_year')->value())
            ?? $years->first(fn (AcademicYear $y) => $source && $y->name > $source->name);

        $sourceClasses = SchoolClass::where('academic_year_id', $source?->id)->orderBy('name')->get();
        $class = $sourceClasses->firstWhere('name', $request->string('source_class')->value())
            ?? $sourceClasses->first();

        return Inertia::render('admin/promotions', [
            'academicYears' => $years->pluck('name'),
            'sourceClasses' => $sourceClasses->pluck('name'),
            'targetClasses' => SchoolClass::where('academic_year_id', $target?->id)->orderBy('name')->pluck('name'),
            'filters' => [
                'source_year' => $source->name ?? '',
                'target_year' => $target->name ?? '',
                'source_class' => $class->name ?? '',
            ],
            'roster' => $class ? $this->roster($class) : [],
        ]);
    }

    public function store(PromotionRequest $request, PromoteStudents $promote): RedirectResponse
    {
        $data = $request->validated();
        $sourceYear = AcademicYear::where('name', $data['source_year'])->firstOrFail();
        $targetYear = AcademicYear::where('name', $data['target_year'])->firstOrFail();
        $source = SchoolClass::where('academic_year_id', $sourceYear->id)
            ->where('name', $data['source_class'])
            ->firstOrFail();

        Gate::authorize('manageMembers', $source);

        $promote->handle($source, $targetYear, $data['decisions'], $request->user()->id);

        return back();
    }

    /**
     * @return list<array{
     *     id: int,
     *     name: string,
     *     nis: string,
     *     action: string|null,
     *     targetClass: string,
     *     processed: bool
     * }>
     */
    private function roster(SchoolClass $class): array
    {
        $records = DB::table('promotion_records')
            ->leftJoin('school_classes', 'school_classes.id', '=', 'promotion_records.target_class_id')
            ->where('source_academic_year_id', $class->academic_year_id)
            ->where('processed_marker', true)
            ->get(['student_id', 'action', 'school_classes.name as target'])
            ->keyBy('student_id');

        return array_values($class->activeStudents()
            ->with('studentProfile')
            ->orderBy('name')
            ->get()
            ->map(function (User $student) use ($records): array {
                $record = $records->get($student->id);

                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'nis' => $student->studentProfile->nis ?? '-',
                    'action' => is_object($record) && isset($record->action) ? (string) $record->action : null,
                    'targetClass' => is_object($record) && isset($record->target) ? (string) $record->target : '',
                    'processed' => $records->has($student->id),
                ];
            })
            ->values()
            ->all());
    }
}
