<?php

namespace App\Http\Requests\Admin;

use App\Models\Schedule;
use Illuminate\Foundation\Http\FormRequest;

class ScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $schedule = $this->route('schedule');

        return $schedule
            ? $this->user()->can('update', $schedule)
            : $this->user()->can('create', Schedule::class);
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'teaching_assignment_id' => ['required', 'integer', 'exists:teacher_assignments,id'],
            'day' => ['required', 'integer', 'between:1,6'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'room' => ['nullable', 'string', 'max:50'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['end_time.after' => 'Jam selesai harus lebih besar dari jam mulai.'];
    }

    /**
     * @return array{
     *     teaching_assignment_id: int,
     *     day: int,
     *     start_time: string,
     *     end_time: string,
     *     room?: string|null
     * }
     */
    public function attributesForSave(): array
    {
        return [
            'teaching_assignment_id' => $this->integer('teaching_assignment_id'),
            'day' => $this->integer('day'),
            'start_time' => $this->string('start_time')->toString(),
            'end_time' => $this->string('end_time')->toString(),
            'room' => $this->input('room'),
        ];
    }
}
