<?php

namespace App\Http\Requests\Teacher;

use App\Enums\UserRole;
use App\Models\LearningMaterial;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class LearningMaterialRequest extends FormRequest
{
    public function authorize(): bool
    {
        $material = $this->route('learningMaterial');
        $user = $this->user();

        return $user?->role === UserRole::Guru
            && ($material instanceof LearningMaterial
                ? $user->can('update', $material)
                : $user->can('create', LearningMaterial::class));
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'teacher_assignment_id' => [
                'required',
                'integer',
                Rule::exists('teacher_assignments', 'id')
                    ->where('teacher_id', $this->user()?->id),
            ],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:20000'],
            'video_url' => ['nullable', 'url', 'max:2048'],
            'pdf' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
            'remove_pdf' => ['sometimes', 'boolean'],
            'status' => ['required', Rule::in([
                LearningMaterial::STATUS_DRAFT,
                LearningMaterial::STATUS_PUBLISHED,
            ])],
        ];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $hasVideo = filled($this->input('video_url'));
            $hasNewPdf = $this->hasFile('pdf');
            $material = $this->route('learningMaterial');
            $hasExistingPdf = $material instanceof LearningMaterial
                && filled($material->pdf_path)
                && ! $this->boolean('remove_pdf');

            if (! $hasVideo && ! $hasNewPdf && ! $hasExistingPdf) {
                $validator->errors()->add('video_url', 'Tambahkan link video atau unggah file PDF.');
            }
        }];
    }
}
