<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AcademicYearRequest;
use App\Models\AcademicYear;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AcademicYearController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', AcademicYear::class);

        return Inertia::render('admin/academicYear', [
            'academicYears' => AcademicYear::query()
                ->withCount('schoolClasses')
                ->orderByDesc('start_date')
                ->orderByDesc('id')
                ->get()
                ->map(fn (AcademicYear $year): array => [
                    'id' => $year->id,
                    'name' => $year->name,
                    'start_date' => $year->start_date?->format('Y-m-d'),
                    'end_date' => $year->end_date?->format('Y-m-d'),
                    'status' => $year->status,
                    'classes_count' => $year->school_classes_count,
                ]),
        ]);
    }

    public function store(AcademicYearRequest $request): RedirectResponse
    {
        $data = $request->validated();
        DB::transaction(function () use ($data): void {
            $this->lockAcademicYears();
            $this->ensureNoOtherActiveYear($data['status']);
            AcademicYear::create($data);
        });

        return to_route('admin.academic-years.index')->with('success', 'Tahun Ajaran berhasil ditambahkan.');
    }

    public function update(AcademicYearRequest $request, AcademicYear $academicYear): RedirectResponse
    {
        $data = $request->validated();
        DB::transaction(function () use ($academicYear, $data): void {
            $this->lockAcademicYears();
            $academicYear->refresh();
            $this->ensureNoOtherActiveYear($data['status'], $academicYear->id);
            $academicYear->update($data);
        });

        return to_route('admin.academic-years.index')->with('success', 'Tahun Ajaran berhasil diperbarui.');
    }

    public function destroy(AcademicYear $academicYear): RedirectResponse
    {
        Gate::authorize('delete', $academicYear);
        if ($academicYear->isActive()) {
            return back()->withErrors(['academicYear' => 'Tahun Ajaran yang sedang aktif tidak dapat dihapus.']);
        }
        $hasClasses = $academicYear->schoolClasses()->exists();
        $hasPromotionBatches = DB::table('promotion_batches')
            ->where('target_academic_year_id', $academicYear->id)
            ->exists();
        $hasPromotionRecords = DB::table('promotion_records')
            ->where('source_academic_year_id', $academicYear->id)
            ->exists();
        if ($hasClasses || $hasPromotionBatches || $hasPromotionRecords) {
            return back()->withErrors(['academicYear' => 'Tahun Ajaran memiliki riwayat akademik dan tidak dapat dihapus.']);
        }
        $academicYear->delete();

        return to_route('admin.academic-years.index')->with('success', 'Tahun Ajaran berhasil dihapus.');
    }

    private function lockAcademicYears(): void
    {
        AcademicYear::query()
            ->orderBy('id')
            ->lockForUpdate()
            ->get(['id']);
    }

    private function ensureNoOtherActiveYear(string $status, ?int $ignoreId = null): void
    {
        if ($status !== AcademicYear::STATUS_ACTIVE) {
            return;
        }
        $query = AcademicYear::query()
            ->where('status', AcademicYear::STATUS_ACTIVE);
        if ($ignoreId !== null) {
            $query->whereKeyNot($ignoreId);
        }
        if ($query->lockForUpdate()->exists()) {
            throw ValidationException::withMessages([
                'status' => 'Masih ada Tahun Ajaran aktif. Selesaikan Tahun Ajaran tersebut sebelum mengaktifkan yang baru.',
            ]);
        }
    }
}
