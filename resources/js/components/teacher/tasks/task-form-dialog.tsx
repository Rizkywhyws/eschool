import { useForm } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import type { FormEvent } from 'react';
import type { ReactNode } from 'react';

import { AdminDialog } from '@/components/admin/admin-dialog';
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
import type { AssignmentOption, SubmissionMode, Task } from '@/types/task';

type Props = {
    task: Task | null;
    assignments: AssignmentOption[];
    onClose: () => void;
};

const FIELD =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

export function TaskFormDialog({ task, assignments, onClose }: Props) {
    const form = useForm({
        teacher_assignment_id: task?.assignment.id ?? assignments[0]?.id ?? '',
        title: task?.title ?? '',
        instructions: task?.instructions ?? '',
        due_at: task?.due_at ?? '',
        attachments: [] as File[],
        remove_attachments: [] as number[],
        submission_mode: (task?.submission_mode ?? 'both') as SubmissionMode,
        status: task?.status ?? 'draft',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                showSuccess({
                    title: task ? 'Tugas Diperbarui' : 'Tugas Dibuat',
                    description: 'Perubahan tugas berhasil disimpan.',
                });
            },
        };

        if (task) {
            form.put(`/guru/assignments/${task.id}`, options);
        } else {
            form.post('/guru/assignments', options);
        }
    }

    function toggleRemovedAttachment(index: number, checked: boolean) {
        form.setData(
            'remove_attachments',
            checked
                ? [...form.data.remove_attachments, index]
                : form.data.remove_attachments.filter((item) => item !== index),
        );
    }

    return (
        <AdminDialog
            title={task ? 'Ubah Tugas' : 'Tambah Tugas'}
            description="Atur instruksi, tenggat, dan cara Murid mengumpulkan tugas."
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <form onSubmit={submit} className="mt-5 space-y-5">
                <FormField
                    label="Kelas dan Mata Pelajaran"
                    htmlFor="task-assignment"
                    error={form.errors.teacher_assignment_id}
                >
                    <Select
                        value={String(form.data.teacher_assignment_id)}
                        onValueChange={(value) =>
                            form.setData('teacher_assignment_id', Number(value))
                        }
                    >
                        <SelectTrigger id="task-assignment" className={FIELD}>
                            <SelectValue placeholder="Pilih penugasan" />
                        </SelectTrigger>
                        <SelectContent>
                            {assignments.map((assignment) => (
                                <SelectItem
                                    key={assignment.id}
                                    value={String(assignment.id)}
                                >
                                    {assignment.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormField>

                <FormField
                    label="Judul Tugas"
                    htmlFor="task-title"
                    error={form.errors.title}
                >
                    <Input
                        id="task-title"
                        required
                        maxLength={150}
                        className={FIELD}
                        value={form.data.title}
                        placeholder="Contoh: Latihan Persamaan Linear"
                        onChange={(event) =>
                            form.setData('title', event.target.value)
                        }
                    />
                </FormField>

                <FormField
                    label="Instruksi"
                    htmlFor="task-instructions"
                    error={form.errors.instructions}
                >
                    <textarea
                        id="task-instructions"
                        required
                        maxLength={20000}
                        className="min-h-32 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-700 shadow-none transition-colors outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        value={form.data.instructions}
                        placeholder="Tuliskan instruksi tugas untuk Murid..."
                        onChange={(event) =>
                            form.setData('instructions', event.target.value)
                        }
                    />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                        label="Tenggat Waktu"
                        htmlFor="task-due-at"
                        error={form.errors.due_at}
                    >
                        <Input
                            id="task-due-at"
                            type="datetime-local"
                            required
                            className={FIELD}
                            value={form.data.due_at}
                            onChange={(event) =>
                                form.setData('due_at', event.target.value)
                            }
                        />
                    </FormField>

                    <FormField
                        label="Jenis Pengumpulan"
                        htmlFor="task-submission-mode"
                        error={form.errors.submission_mode}
                    >
                        <Select
                            value={form.data.submission_mode}
                            onValueChange={(value) =>
                                form.setData(
                                    'submission_mode',
                                    value as SubmissionMode,
                                )
                            }
                        >
                            <SelectTrigger
                                id="task-submission-mode"
                                className={FIELD}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="text">
                                    Jawaban teks
                                </SelectItem>
                                <SelectItem value="file">File saja</SelectItem>
                                <SelectItem value="both">
                                    Teks dan file
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </FormField>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="task-attachments"
                        className="text-xs font-medium text-slate-700"
                    >
                        Lampiran Tugas{' '}
                        <span className="font-normal text-slate-400">
                            (Maks. 3 file, 10 MB per file)
                        </span>
                    </label>
                    <div className="flex items-start gap-2 rounded-lg border border-slate-200 p-3">
                        <FileText className="mt-1 size-4 shrink-0 text-slate-400" />
                        <div className="min-w-0 flex-1">
                            {task?.attachments.map((attachment, index) => (
                                <label
                                    key={attachment.url}
                                    className="mb-2 flex items-center gap-2 text-xs text-slate-600"
                                >
                                    <input
                                        type="checkbox"
                                        checked={form.data.remove_attachments.includes(
                                            index,
                                        )}
                                        onChange={(event) =>
                                            toggleRemovedAttachment(
                                                index,
                                                event.target.checked,
                                            )
                                        }
                                        className="size-4 rounded border-slate-300 accent-blue-600"
                                    />
                                    Hapus {attachment.label}
                                </label>
                            ))}
                            <Input
                                id="task-attachments"
                                type="file"
                                multiple
                                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png"
                                className="h-auto w-full min-w-0 border-0 p-0 text-xs shadow-none file:mr-2 file:h-8 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 focus-visible:ring-0"
                                onChange={(event) =>
                                    form.setData(
                                        'attachments',
                                        Array.from(event.target.files ?? []),
                                    )
                                }
                            />
                            {form.data.attachments.length > 0 && (
                                <p className="mt-2 text-xs text-slate-500">
                                    {form.data.attachments.length} file baru
                                    dipilih
                                </p>
                            )}
                        </div>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                        PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG/JPEG, atau PNG.
                    </p>
                    <InputError
                        message={
                            form.errors.attachments ??
                            form.errors['attachments.0']
                        }
                    />
                </div>

                <FormField
                    label="Status Publikasi"
                    htmlFor="task-status"
                    error={form.errors.status}
                >
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            form.setData(
                                'status',
                                value as 'draft' | 'published',
                            )
                        }
                    >
                        <SelectTrigger id="task-status" className={FIELD}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">
                                Dipublikasikan
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </FormField>

                <p className="text-xs leading-relaxed text-slate-400">
                    Pengumpulan setelah tenggat tetap diterima dan ditandai
                    terlambat. Murid dapat mengganti jawaban sampai tenggat.
                </p>

                {Object.values(form.errors).some(Boolean) && (
                    <p
                        role="alert"
                        className="text-xs leading-relaxed text-red-600"
                    >
                        Periksa kembali data dan lampiran yang ditandai.
                    </p>
                )}

                <DialogFooter className="border-t border-slate-100 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={form.processing}
                        onClick={onClose}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        disabled={form.processing || assignments.length === 0}
                    >
                        {form.processing
                            ? 'Menyimpan...'
                            : task
                              ? 'Simpan Perubahan'
                              : 'Simpan Tugas'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}

function FormField({
    label,
    htmlFor,
    error,
    children,
}: {
    label: string;
    htmlFor: string;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-2">
            <label
                htmlFor={htmlFor}
                className="text-xs font-medium text-slate-700"
            >
                {label}
            </label>
            {children}
            <InputError message={error} />
        </div>
    );
}
