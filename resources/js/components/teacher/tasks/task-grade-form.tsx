import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { showSuccess } from '@/lib/success';
import type { TaskSubmissionDetailProps } from '@/types/task';

type Submission = TaskSubmissionDetailProps['submission'];

export function TaskGradeForm({
    taskId,
    submission,
}: {
    taskId: number;
    submission: Submission;
}) {
    const form = useForm({
        score: submission.score ?? '',
        feedback: submission.feedback ?? '',
        publication_status: submission.publication_status,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(
            `/guru/assignments/${taskId}/submissions/${submission.id}/grade`,
            {
                preserveScroll: true,
                onSuccess: () =>
                    showSuccess({
                        title: 'Penilaian Disimpan',
                        description:
                            'Nilai dan status publikasi berhasil diperbarui.',
                    }),
            },
        );
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="submission-score"
                        className="text-xs font-medium text-slate-700"
                    >
                        Nilai (0–100)
                    </label>
                    <Input
                        id="submission-score"
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        required
                        value={form.data.score}
                        onChange={(event) =>
                            form.setData('score', event.target.value)
                        }
                    />
                    <InputError message={form.errors.score} />
                </div>
                <div className="space-y-2">
                    <label
                        htmlFor="submission-publication"
                        className="text-xs font-medium text-slate-700"
                    >
                        Publikasi Nilai
                    </label>
                    <Select
                        value={form.data.publication_status}
                        onValueChange={(value) =>
                            form.setData(
                                'publication_status',
                                value as 'draft' | 'published',
                            )
                        }
                    >
                        <SelectTrigger id="submission-publication">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="draft">
                                Simpan sebagai draft
                            </SelectItem>
                            <SelectItem value="published">
                                Publikasikan ke Murid
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.publication_status} />
                </div>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="submission-feedback"
                    className="text-xs font-medium text-slate-700"
                >
                    Feedback
                </label>
                <textarea
                    id="submission-feedback"
                    maxLength={10000}
                    className="min-h-24 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-700 transition-colors outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                    value={form.data.feedback}
                    onChange={(event) =>
                        form.setData('feedback', event.target.value)
                    }
                    placeholder="Berikan feedback untuk Murid..."
                />
                <InputError message={form.errors.feedback} />
            </div>

            {Object.values(form.errors).some(Boolean) && (
                <p role="alert" className="text-xs text-red-600">
                    Nilai harus berada pada rentang 0–100 dengan maksimal dua
                    angka desimal.
                </p>
            )}

            <DialogFooter className="border-t border-slate-100 pt-4">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Menyimpan...' : 'Simpan Penilaian'}
                </Button>
            </DialogFooter>
        </form>
    );
}
