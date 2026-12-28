import { Link, router } from '@inertiajs/react';
import {
    CalendarClock,
    FileText,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { PaginatedTasks, Task, TaskFilters } from '@/types/task';

type Props = {
    tasks: PaginatedTasks;
    filters: TaskFilters;
    hasAssignments: boolean;
    onCreate: () => void;
    onEdit: (task: Task) => void;
    onDelete: (task: Task) => void;
    onResetFilters: () => void;
};

export function TaskTable({
    tasks,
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
            {tasks.data.length > 0 ? (
                <div className="divide-y divide-slate-100">
                    {tasks.data.map((task) => (
                        <article
                            key={task.id}
                            className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/50 sm:flex-row sm:items-start sm:justify-between md:px-6"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                    <Link
                                        href={`/guru/assignments/${task.id}`}
                                        className="text-sm font-semibold text-slate-900 transition-colors hover:text-blue-700"
                                    >
                                        {task.title}
                                    </Link>
                                    <TaskStatus status={task.status} />
                                </div>

                                <p className="mt-1.5 text-xs text-slate-500">
                                    {task.assignment.class_name}
                                    <span className="mx-1.5 text-slate-300">
                                        ·
                                    </span>
                                    {task.assignment.course_name}
                                    <span className="mx-1.5 text-slate-300">
                                        ·
                                    </span>
                                    {task.assignment.academic_year}
                                </p>

                                <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                                    {task.instructions}
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CalendarClock className="size-3.5 text-slate-400" />
                                        Tenggat {task.due_at_label}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <FileText className="size-3.5 text-slate-400" />
                                        {task.attachments.length} lampiran
                                    </span>
                                    <span>
                                        {task.submissions_count} pengumpulan
                                    </span>
                                    <span>Dibuat {task.created_at}</span>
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
                                            aria-label={`Aksi untuk ${task.title}`}
                                        >
                                            <MoreHorizontal className="size-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-48"
                                    >
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={`/guru/assignments/${task.id}`}
                                            >
                                                Lihat tugas dan pengumpulan
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onSelect={() => onEdit(task)}
                                        >
                                            <Pencil className="size-4" />
                                            Ubah Tugas
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            disabled={
                                                task.submissions_count > 0
                                            }
                                            onSelect={() => onDelete(task)}
                                            className="text-red-600 focus:text-red-600"
                                        >
                                            <Trash2 className="size-4" />
                                            {task.submissions_count > 0
                                                ? 'Tidak dapat dihapus'
                                                : 'Hapus Tugas'}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="px-5 py-14 text-center md:px-6">
                    <FileText className="mx-auto size-7 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-800">
                        {hasActiveFilters
                            ? 'Tugas tidak ditemukan'
                            : 'Belum ada tugas'}
                    </p>
                    <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                        {hasActiveFilters
                            ? 'Tidak ada tugas yang sesuai dengan pencarian atau filter yang dipilih.'
                            : hasAssignments
                              ? 'Buat tugas untuk salah satu kelas dan mata pelajaran yang Anda ampu.'
                              : 'Anda belum memiliki penugasan kelas dan mata pelajaran untuk membuat tugas.'}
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
                                Tambah Tugas
                            </Button>
                        )
                    )}
                </div>
            )}

            {tasks.last_page > 1 && (
                <nav
                    aria-label="Halaman tugas"
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 md:px-6"
                >
                    <p className="text-xs text-slate-500 tabular-nums">
                        Halaman {tasks.current_page} dari {tasks.last_page}
                    </p>
                    <div className="flex flex-wrap items-center gap-1">
                        {tasks.links.map((link, index) => (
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

function TaskStatus({ status }: { status: Task['status'] }) {
    const published = status === 'published';

    return (
        <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${published ? 'text-emerald-700' : 'text-slate-500'}`}
        >
            <span
                className={`size-1.5 rounded-full ${published ? 'bg-emerald-500' : 'bg-slate-400'}`}
            />
            {published ? 'Dipublikasikan' : 'Draft'}
        </span>
    );
}
