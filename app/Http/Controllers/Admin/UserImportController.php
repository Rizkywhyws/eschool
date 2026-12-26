<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Users\CreateUserWithActivation;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserImportRules;
use App\Models\SchoolClass;
use App\Models\User;
use App\Services\UserSpreadsheet;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class UserImportController extends Controller
{
    public function __construct(
        private UserSpreadsheet $spreadsheet,
    ) {}

    public function template(string $role): BinaryFileResponse
    {
        Gate::authorize('create', User::class);
        abort_unless(in_array($role, ['guru', 'murid'], true), 404);

        $path = tempnam(sys_get_temp_dir(), 'tpl');

        $this->spreadsheet->writeTemplate($role, $path);

        return response()
            ->download($path, "template-{$role}.xlsx")
            ->deleteFileAfterSend();
    }

    public function preview(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);
        [$rows, $errors] = $this->parse($request);

        return back()->with('import_preview', [
            'rows' => collect($rows)
                ->map(fn ($row, $number) => [
                    'number' => $number,
                    'name' => $row['name'] ?? '',
                    'email' => $row['email'] ?? '',
                ])
                ->values(),
            'errors' => $errors,
        ]);
    }

    public function store(
        Request $request,
        CreateUserWithActivation $createUser,
    ): RedirectResponse {
        Gate::authorize('create', User::class);
        [$rows, $errors, $class] = $this->parse($request);

        if ($errors !== []) {
            return back()->withErrors(['file' => $errors[0]]);
        }

        // Akun dan penempatan kelas berhasil bersama, atau batal bersama.
        $cards = DB::transaction(function () use ($rows, $class, $createUser) {
            $cards = $createUser->handleMany(array_values($rows));

            $class?->enrollStudents(
                User::whereIn('user_code', array_column($cards, 'user_code'))
                    ->pluck('id')
                    ->all(),
            );

            return $cards;
        });

        $target = $class ? " ke {$class->name}" : '';

        return to_route('admin.users.index')
            ->with(
                'success',
                count($cards)." akun berhasil diimpor{$target}. Unduh atau salin kode aktivasi.",
            )
            ->with('activation_cards', $cards);
    }

    private function parse(Request $request): array
    {
        $validated = $request->validate([
            'role' => ['required', Rule::in(['guru', 'murid'])],
            'school_class_id' => [
                'nullable',
                'integer',
                'exists:school_classes,id',
                Rule::prohibitedIf($request->input('role') === 'guru'),
            ],
            'file' => ['required', 'file', 'extensions:xlsx', 'max:2048'],
        ]);

        $class = isset($validated['school_class_id'])
            ? SchoolClass::findOrFail($validated['school_class_id'])
            : null;

        if ($class) {
            Gate::authorize('manageMembers', $class);
        }

        $role = $validated['role'];

        $rows = $this->spreadsheet->read(
            $request->file('file')->getRealPath(),
            $role,
        );

        $numbers = array_keys($rows);

        foreach ($rows as $index => $row) {
            if (! is_array($row)) {
                continue;
            }

            $rows[$index]['role'] = $role;

            if (is_string($row['email'] ?? null)) {
                $rows[$index]['email'] = Str::lower(trim($row['email']));
            }
        }

        $validator = Validator::make(
            ['users' => array_values($rows)],
            UserImportRules::rules(UserSpreadsheet::MAX_ROWS),
            attributes: UserImportRules::attributes(),
        );

        $errors = [];

        foreach ($validator->errors()->messages() as $key => $messages) {
            if (preg_match('/^users\.(\d+)(?:\..+)?$/', $key, $matches)) {
                $index = (int) $matches[1];
                $number = $numbers[$index] ?? $index + 2;

                $errors[] = 'Baris '.$number.': '.$messages[0];

                continue;
            }

            $errors[] = $messages[0];
        }

        return [$rows, $errors, $class];
    }
}
