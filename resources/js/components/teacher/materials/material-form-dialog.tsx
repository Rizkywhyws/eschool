import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { FileText, Video } from 'lucide-react';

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
import type {
    AssignmentOption,
    Material,
    MaterialStatus,
} from '@/types/learning-material';

type Props = {
    material: Material | null;
    assignments: AssignmentOption[];
    onClose: () => void;
};

const FIELD =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

export function MaterialFormDialog({ material, assignments, onClose }: Props) {
    const form = useForm({
        teacher_assignment_id:
            material?.assignment.id ?? assignments[0]?.id ?? '',
        title: material?.title ?? '',
        description: material?.description ?? '',
        video_url: material?.video_url ?? '',
        pdf: null as File | null,
        remove_pdf: false,
        status: (material?.status ?? 'draft') as MaterialStatus,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                onClose();

                showSuccess({
                    title: material ? 'Materi Diperbarui' : 'Materi Dibuat',
                    description: 'Perubahan materi berhasil disimpan.',
                });
            },
        };

        if (material) {
            form.put(`/guru/materials/${material.id}`, options);
        } else {
            form.post('/guru/materials', options);
        }
    }

    const hasErrors = Object.values(form.errors).some(Boolean);

    return (
        <AdminDialog
            title={material ? 'Ubah Materi' : 'Tambah Materi'}
            description="Atur informasi dan konten pembelajaran untuk kelas yang Anda ampu."
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <form onSubmit={submit} className="mt-5 space-y-5">
                <div className="space-y-2">
                    <label
                        htmlFor="material-assignment"
                        className="text-xs font-medium text-slate-700"
                    >
                        Kelas dan Mata Pelajaran
                    </label>

                    <Select
                        value={String(form.data.teacher_assignment_id)}
                        onValueChange={(value) =>
                            form.setData('teacher_assignment_id', Number(value))
                        }
                        disabled={assignments.length === 0}
                    >
                        <SelectTrigger
                            id="material-assignment"
                            className={FIELD}
                        >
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

                    <InputError message={form.errors.teacher_assignment_id} />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="material-title"
                        className="text-xs font-medium text-slate-700"
                    >
                        Judul Materi
                    </label>

                    <Input
                        id="material-title"
                        value={form.data.title}
                        maxLength={150}
                        className={FIELD}
                        placeholder="Contoh: Pengenalan Pemrograman Web"
                        onChange={(event) =>
                            form.setData('title', event.target.value)
                        }
                    />

                    <InputError message={form.errors.title} />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="material-description"
                        className="text-xs font-medium text-slate-700"
                    >
                        Deskripsi
                    </label>

                    <textarea
                        id="material-description"
                        className="min-h-28 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-700 shadow-none transition-colors outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        value={form.data.description}
                        placeholder="Jelaskan isi atau tujuan pembelajaran materi..."
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />

                    <InputError message={form.errors.description} />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="material-video"
                        className="text-xs font-medium text-slate-700"
                    >
                        Link Video
                        <span className="ml-1 font-normal text-slate-400">
                            (Opsional)
                        </span>
                    </label>

                    <div className="relative">
                        <Video className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />

                        <Input
                            id="material-video"
                            type="url"
                            placeholder="https://..."
                            value={form.data.video_url}
                            className={`${FIELD} pl-9`}
                            onChange={(event) =>
                                form.setData('video_url', event.target.value)
                            }
                        />
                    </div>

                    <InputError message={form.errors.video_url} />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="material-pdf"
                        className="text-xs font-medium text-slate-700"
                    >
                        File PDF
                        <span className="ml-1 font-normal text-slate-400">
                            (Maks. 10 MB)
                        </span>
                    </label>

                    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <FileText className="size-4 shrink-0 text-slate-400" />

                            <div className="min-w-0">
                                <p className="truncate text-sm text-slate-700">
                                    {form.data.pdf?.name ??
                                        (material?.has_pdf
                                            ? 'PDF sudah tersimpan'
                                            : 'Belum ada file PDF dipilih')}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-400">
                                    {form.data.pdf
                                        ? `${(form.data.pdf.size / 1024 / 1024).toFixed(2)} MB`
                                        : 'Format yang didukung: PDF'}
                                </p>
                            </div>
                        </div>

                        <Input
                            id="material-pdf"
                            type="file"
                            accept="application/pdf,.pdf"
                            className="h-auto w-full min-w-0 border-0 p-0 text-xs shadow-none file:mr-2 file:h-8 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 focus-visible:ring-0 sm:w-[220px]"
                            onChange={(event) =>
                                form.setData(
                                    'pdf',
                                    event.target.files?.[0] ?? null,
                                )
                            }
                        />
                    </div>

                    <InputError message={form.errors.pdf} />

                    {material?.has_pdf && (
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                            <input
                                type="checkbox"
                                checked={form.data.remove_pdf}
                                onChange={(event) =>
                                    form.setData(
                                        'remove_pdf',
                                        event.target.checked,
                                    )
                                }
                                className="size-4 rounded border-slate-300 accent-blue-600"
                            />
                            Hapus PDF yang tersimpan
                        </label>
                    )}
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="material-status"
                        className="text-xs font-medium text-slate-700"
                    >
                        Status Publikasi
                    </label>

                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            form.setData('status', value as MaterialStatus)
                        }
                    >
                        <SelectTrigger id="material-status" className={FIELD}>
                            <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">
                                Dipublikasikan
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    <p className="text-xs leading-relaxed text-slate-400">
                        Materi berstatus draft belum ditampilkan kepada murid.
                    </p>

                    <InputError message={form.errors.status} />
                </div>

                {hasErrors && (
                    <p
                        role="alert"
                        className="text-xs leading-relaxed text-red-600"
                    >
                        Terdapat data yang belum sesuai. Periksa kembali kolom
                        yang ditandai.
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
                            : material
                              ? 'Simpan Perubahan'
                              : 'Simpan Materi'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}
