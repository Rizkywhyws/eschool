import { useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { FIELD, toIso, toLocalInput } from '@/lib/quiz';
import { showSuccess } from '@/lib/success';
import type { QuizSummary } from '@/types/quiz';
import type { AssignmentOption } from '@/types/task';

type Props = {
    quiz: QuizSummary | null;
    assignments: AssignmentOption[];
    onClose: () => void;
};

export function QuizFormDialog({ quiz, assignments, onClose }: Props) {
    const form = useForm({
        teacher_assignment_id: quiz?.assignment.id ?? assignments[0]?.id ?? '',
        title: quiz?.title ?? '',
        description: quiz?.description ?? '',
        instructions: quiz?.instructions ?? '',
        opens_at: toLocalInput(quiz?.opens_at),
        closes_at: toLocalInput(quiz?.closes_at),
        duration_minutes: quiz?.duration_minutes ?? 30,
        multi_select_scoring: quiz?.multi_select_scoring ?? 'exact',
        show_answer_key: quiz?.show_answer_key ?? false,
    });
    const attempted = (quiz?.attempts_count ?? 0) > 0;
    const classLocked = attempted || quiz?.status === 'published';

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            opens_at: toIso(data.opens_at),
            closes_at: toIso(data.closes_at),
        }));

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                showSuccess({
                    title: quiz ? 'Kuis Diperbarui' : 'Kuis Dibuat',
                    description: 'Pengaturan kuis berhasil disimpan.',
                });
            },
        };

        if (quiz) {
            form.put(`/teacher/quizzes/${quiz.id}`, options);
        } else {
            form.post('/teacher/quizzes', options);
        }
    }

    return (
        <AdminDialog
            title={quiz ? 'Pengaturan Kuis' : 'Tambah Kuis'}
            description={
                attempted
                    ? 'Kuis sudah dikerjakan, sehingga sebagian pengaturan dikunci.'
                    : 'Atur kelas, jadwal, dan durasi pengerjaan.'
            }
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <form onSubmit={submit} className="space-y-4">
                <Field
                    label="Kelas dan mata pelajaran"
                    error={form.errors.teacher_assignment_id}
                >
                    <select
                        className={FIELD}
                        required
                        disabled={classLocked}
                        value={form.data.teacher_assignment_id}
                        onChange={(event) =>
                            form.setData(
                                'teacher_assignment_id',
                                Number(event.target.value),
                            )
                        }
                    >
                        {assignments.map((assignment) => (
                            <option key={assignment.id} value={assignment.id}>
                                {assignment.label}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Judul" error={form.errors.title}>
                    <input
                        className={FIELD}
                        required
                        maxLength={150}
                        value={form.data.title}
                        onChange={(event) =>
                            form.setData('title', event.target.value)
                        }
                    />
                </Field>

                <Field label="Deskripsi" error={form.errors.description}>
                    <textarea
                        className={`${FIELD} min-h-20`}
                        maxLength={2000}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />
                </Field>

                <Field label="Instruksi" error={form.errors.instructions}>
                    <textarea
                        className={`${FIELD} min-h-24`}
                        maxLength={10000}
                        value={form.data.instructions}
                        onChange={(event) =>
                            form.setData('instructions', event.target.value)
                        }
                    />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Dibuka" error={form.errors.opens_at}>
                        <input
                            type="datetime-local"
                            className={FIELD}
                            required
                            disabled={attempted}
                            value={form.data.opens_at}
                            onChange={(event) =>
                                form.setData('opens_at', event.target.value)
                            }
                        />
                    </Field>
                    <Field label="Ditutup" error={form.errors.closes_at}>
                        <input
                            type="datetime-local"
                            className={FIELD}
                            required
                            value={form.data.closes_at}
                            onChange={(event) =>
                                form.setData('closes_at', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        label="Durasi (menit)"
                        error={form.errors.duration_minutes}
                    >
                        <input
                            type="number"
                            className={FIELD}
                            required
                            min={1}
                            max={600}
                            disabled={attempted}
                            value={form.data.duration_minutes}
                            onChange={(event) =>
                                form.setData(
                                    'duration_minutes',
                                    Number(event.target.value),
                                )
                            }
                        />
                    </Field>
                    <Field
                        label="Skor pilihan ganda"
                        error={form.errors.multi_select_scoring}
                    >
                        <select
                            className={FIELD}
                            disabled={attempted}
                            value={form.data.multi_select_scoring}
                            onChange={(event) =>
                                form.setData(
                                    'multi_select_scoring',
                                    event.target.value as 'exact' | 'partial',
                                )
                            }
                        >
                            <option value="exact">Harus tepat semua</option>
                            <option value="partial">Nilai sebagian</option>
                        </select>
                    </Field>
                </div>

                <label className="flex items-start gap-3 text-sm text-slate-700">
                    <input
                        type="checkbox"
                        className="mt-1 size-4 accent-blue-600"
                        checked={form.data.show_answer_key}
                        onChange={(event) =>
                            form.setData(
                                'show_answer_key',
                                event.target.checked,
                            )
                        }
                    />
                    <span>
                        Tampilkan kunci jawaban setelah nilai dipublikasikan dan
                        kuis ditutup
                    </span>
                </label>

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

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700">
                    {label}
                </span>
                {children}
            </label>
            <InputError message={error} />
        </div>
    );
}
