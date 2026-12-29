import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';

import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { FIELD, QUESTION_TYPE_LABELS } from '@/lib/quiz';
import { showSuccess } from '@/lib/success';
import type { QuestionType, QuizQuestion } from '@/types/quiz';

type Props = {
    quizId: number;
    question: QuizQuestion | null;
    onClose: () => void;
};

const EMPTY_OPTION = { text: '', is_correct: false };

export function QuestionFormDialog({ quizId, question, onClose }: Props) {
    const form = useForm({
        type: (question?.type ?? 'single_choice') as QuestionType,
        prompt: question?.prompt ?? '',
        points: question?.points ?? 10,
        options: question?.options.length
            ? question.options.map((option) => ({
                  text: option.text,
                  is_correct: option.is_correct ?? false,
              }))
            : [{ ...EMPTY_OPTION }, { ...EMPTY_OPTION }],
    });
    const errors = form.errors as Record<string, string | undefined>;
    const isEssay = form.data.type === 'essay';
    const isSingle = form.data.type === 'single_choice';

    function changeType(type: QuestionType) {
        const firstCorrect = form.data.options.findIndex(
            (option) => option.is_correct,
        );

        form.setData({
            ...form.data,
            type,
            options:
                type === 'single_choice'
                    ? form.data.options.map((option, index) => ({
                          ...option,
                          is_correct: index === firstCorrect,
                      }))
                    : form.data.options,
        });
    }

    function markCorrect(target: number, checked: boolean) {
        form.setData(
            'options',
            form.data.options.map((option, index) => ({
                ...option,
                is_correct: isSingle
                    ? index === target
                    : index === target
                      ? checked
                      : option.is_correct,
            })),
        );
    }

    function changeText(target: number, text: string) {
        form.setData(
            'options',
            form.data.options.map((option, index) =>
                index === target ? { ...option, text } : option,
            ),
        );
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            options: data.type === 'essay' ? [] : data.options,
        }));

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                showSuccess({
                    title: 'Pertanyaan Disimpan',
                    description: 'Daftar pertanyaan sudah diperbarui.',
                });
            },
        };
        const url = `/teacher/quizzes/${quizId}/questions`;

        if (question) {
            form.put(`${url}/${question.id}`, options);
        } else {
            form.post(url, options);
        }
    }

    return (
        <AdminDialog
            title={question ? 'Ubah Pertanyaan' : 'Tambah Pertanyaan'}
            description="Tentukan jenis, poin, dan kunci jawaban."
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                    <label className="space-y-1.5 text-sm font-medium text-slate-700">
                        <span>Jenis</span>
                        <select
                            className={FIELD}
                            value={form.data.type}
                            onChange={(event) =>
                                changeType(event.target.value as QuestionType)
                            }
                        >
                            {Object.entries(QUESTION_TYPE_LABELS).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ),
                            )}
                        </select>
                    </label>
                    <label className="space-y-1.5 text-sm font-medium text-slate-700">
                        <span>Poin</span>
                        <input
                            type="number"
                            className={FIELD}
                            required
                            min={0.01}
                            max={1000}
                            step={0.01}
                            value={form.data.points}
                            onChange={(event) =>
                                form.setData(
                                    'points',
                                    Number(event.target.value),
                                )
                            }
                        />
                    </label>
                </div>
                <InputError message={errors.points} />

                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                    <span>Pertanyaan</span>
                    <textarea
                        className={`${FIELD} min-h-28`}
                        required
                        maxLength={5000}
                        value={form.data.prompt}
                        onChange={(event) =>
                            form.setData('prompt', event.target.value)
                        }
                    />
                </label>
                <InputError message={errors.prompt} />

                {!isEssay && (
                    <fieldset className="space-y-2">
                        <legend className="mb-2 text-sm font-medium text-slate-700">
                            Pilihan jawaban, tandai yang benar
                        </legend>
                        {form.data.options.map((option, index) => (
                            <div key={index}>
                                <div className="flex items-center gap-3">
                                    <input
                                        type={isSingle ? 'radio' : 'checkbox'}
                                        name="correct-option"
                                        className="size-4 accent-blue-600"
                                        aria-label={`Pilihan ${index + 1} benar`}
                                        checked={option.is_correct}
                                        onChange={(event) =>
                                            markCorrect(
                                                index,
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    <input
                                        className={FIELD}
                                        required
                                        maxLength={1000}
                                        aria-label={`Teks pilihan ${index + 1}`}
                                        placeholder={`Pilihan ${index + 1}`}
                                        value={option.text}
                                        onChange={(event) =>
                                            changeText(
                                                index,
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Hapus pilihan ${index + 1}`}
                                        disabled={form.data.options.length <= 2}
                                        onClick={() =>
                                            form.setData(
                                                'options',
                                                form.data.options.filter(
                                                    (_, i) => i !== index,
                                                ),
                                            )
                                        }
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                                <InputError
                                    message={errors[`options.${index}.text`]}
                                />
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={form.data.options.length >= 10}
                            onClick={() =>
                                form.setData('options', [
                                    ...form.data.options,
                                    { ...EMPTY_OPTION },
                                ])
                            }
                        >
                            <Plus className="size-4" />
                            Tambah pilihan
                        </Button>
                    </fieldset>
                )}
                <InputError message={errors.options ?? errors.quiz} />

                <div className="flex justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={form.processing}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </div>
            </form>
        </AdminDialog>
    );
}
