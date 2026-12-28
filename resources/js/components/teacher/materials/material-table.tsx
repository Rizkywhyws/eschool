import { Link, router } from '@inertiajs/react';
import {
    FileText,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
    Video,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type {
    Material,
    MaterialFilters,
    PaginatedMaterials,
} from '@/types/learning-material';

type Props = {
    materials: PaginatedMaterials;
    filters: MaterialFilters;
    hasAssignments: boolean;
    onCreate: () => void;
    onEdit: (material: Material) => void;
    onDelete: (material: Material) => void;
    onResetFilters: () => void;
};

export function MaterialTable({
    materials,
    filters,
    hasAssignments,
    onCreate,
    onEdit,
    onDelete,
    onResetFilters,
}: Props) {
    const hasActiveFilters =
        Boolean(filters.search) ||
        Boolean(filters.status) ||
        filters.assignment_id !== '';

    return (
        <>
            {materials.data.length > 0 ? (
                <div className="divide-y divide-slate-100">
                    {materials.data.map((material) => (
                        <article
                            key={material.id}
                            className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/50 sm:flex-row sm:items-start sm:justify-between md:px-6"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                    <Link
                                        href={`/guru/materials/${material.id}`}
                                        className="text-sm font-semibold text-slate-900 transition-colors hover:text-blue-700"
                                    >
                                        {material.title}
                                    </Link>

                                    <MaterialStatus status={material.status} />
                                </div>

                                <p className="mt-1.5 text-xs text-slate-500">
                                    {material.assignment.class_name}
                                    <span className="mx-1.5 text-slate-300">
                                        ·
                                    </span>
                                    {material.assignment.course_name}
                                    <span className="mx-1.5 text-slate-300">
                                        ·
                                    </span>
                                    {material.assignment.academic_year}
                                </p>

                                {material.description && (
                                    <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                                        {material.description}
                                    </p>
                                )}

                                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                                    {material.has_pdf && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <FileText className="size-3.5" />
                                            PDF
                                        </span>
                                    )}

                                    {material.video_url && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <Video className="size-3.5" />
                                            Video
                                        </span>
                                    )}

                                    <span>
                                        Diperbarui {material.updated_at}
                                    </span>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-end">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 text-slate-500"
                                            aria-label={`Aksi untuk ${material.title}`}
                                        >
                                            <MoreHorizontal className="size-4" />
                                        </Button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        align="end"
                                        className="w-40"
                                    >
                                        <DropdownMenuItem
                                            onSelect={() => onEdit(material)}
                                        >
                                            <Pencil className="size-4" />
                                            Ubah Materi
                                        </DropdownMenuItem>

                                        <DropdownMenuSeparator />

                                        <DropdownMenuItem
                                            onSelect={() => onDelete(material)}
                                            className="text-red-600 focus:text-red-600"
                                        >
                                            <Trash2 className="size-4" />
                                            Hapus Materi
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <EmptyState
                    hasActiveFilters={hasActiveFilters}
                    hasAssignments={hasAssignments}
                    onCreate={onCreate}
                    onResetFilters={onResetFilters}
                />
            )}

            {materials.last_page > 1 && (
                <nav
                    aria-label="Halaman materi"
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 md:px-6"
                >
                    <p className="text-xs text-slate-500 tabular-nums">
                        Halaman {materials.current_page} dari{' '}
                        {materials.last_page}
                    </p>

                    <div className="flex flex-wrap items-center gap-1">
                        {materials.links.map((link, index) => (
                            <Button
                                key={`${index}-${link.label}`}
                                type="button"
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                className="min-w-9"
                                disabled={!link.url}
                                onClick={() =>
                                    link.url &&
                                    router.get(
                                        link.url,
                                        {},
                                        {
                                            preserveState: true,
                                            preserveScroll: true,
                                        },
                                    )
                                }
                            >
                                {link.label
                                    .replace('&laquo; Previous', 'Sebelumnya')
                                    .replace('Next &raquo;', 'Berikutnya')}
                            </Button>
                        ))}
                    </div>
                </nav>
            )}
        </>
    );
}

function MaterialStatus({ status }: { status: Material['status'] }) {
    const published = status === 'published';

    return (
        <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
                published ? 'text-emerald-700' : 'text-slate-500'
            }`}
        >
            <span
                className={`size-1.5 rounded-full ${
                    published ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
            />
            {published ? 'Dipublikasikan' : 'Draft'}
        </span>
    );
}

function EmptyState({
    hasActiveFilters,
    hasAssignments,
    onCreate,
    onResetFilters,
}: {
    hasActiveFilters: boolean;
    hasAssignments: boolean;
    onCreate: () => void;
    onResetFilters: () => void;
}) {
    return (
        <div className="px-5 py-14 text-center md:px-6">
            <FileText className="mx-auto size-7 text-slate-300" />

            <p className="mt-3 text-sm font-semibold text-slate-800">
                {hasActiveFilters
                    ? 'Materi tidak ditemukan'
                    : 'Belum ada materi'}
            </p>

            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                {hasActiveFilters
                    ? 'Tidak ada materi yang sesuai dengan pencarian atau filter yang dipilih.'
                    : hasAssignments
                      ? 'Buat materi pembelajaran untuk salah satu kelas dan mata pelajaran yang Anda ampu.'
                      : 'Anda belum memiliki penugasan kelas dan mata pelajaran untuk membuat materi.'}
            </p>

            {hasActiveFilters ? (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={onResetFilters}
                >
                    Reset Filter
                </Button>
            ) : (
                hasAssignments && (
                    <Button
                        type="button"
                        size="sm"
                        className="mt-4"
                        onClick={onCreate}
                    >
                        <Plus className="size-4" />
                        Tambah Materi
                    </Button>
                )
            )}
        </div>
    );
}
