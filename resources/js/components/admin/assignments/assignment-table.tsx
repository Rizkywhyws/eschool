
import {
    ChevronLeft,
    ChevronRight,
    Ellipsis,
    Eye,
    Pencil,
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
import type {
    PaginatedAssignments,
    TeacherAssignment,
} from '@/types/teacher-assignment';

type Props = {
    assignments: PaginatedAssignments;
    onDetail: (assignment: TeacherAssignment) => void;
    onEdit: (assignment: TeacherAssignment) => void;
    onDelete: (assignment: TeacherAssignment) => void;
    onPageChange: (page: number) => void;
};

export function AssignmentTable({
    assignments,
    onDetail,
    onEdit,
    onDelete,
    onPageChange,
}: Props) {
    const currentPage = assignments.current_page;
    const lastPage = Math.max(assignments.last_page, 1);

    // Tampilkan maksimal lima nomor halaman di sekitar halaman aktif.
    const pageStart = Math.max(
        1,
        Math.min(currentPage - 2, lastPage - 4),
    );

    const visiblePages = Array.from(
        { length: Math.min(lastPage, 5) },
        (_, index) => pageStart + index,
    );

    const showLeadingEllipsis = pageStart > 2;
    const showTrailingEllipsis =
        pageStart + visiblePages.length - 1 < lastPage - 1;

    return (
        <>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="border-y border-slate-200 bg-slate-50/70">
                        <tr>
                            <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold text-slate-500"
                            >
                                Nama Guru
                            </th>

                            <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold text-slate-500"
                            >
                                Mata Pelajaran
                            </th>

                            <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold text-slate-500"
                            >
                                Kelas
                            </th>

                            <th
                                scope="col"
                                className="px-5 py-3.5 text-xs font-semibold text-slate-500"
                            >
                                Tahun Ajaran
                            </th>

                            <th
                                scope="col"
                                className="w-20 px-5 py-3.5 text-right text-xs font-semibold text-slate-500"
                            >
                                Aksi
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {assignments.data.map((assignment) => (
                            <tr
                                key={assignment.id}
                                className="transition-colors hover:bg-slate-50/60"
                            >
                                <td className="px-5 py-4">
                                    <span className="font-semibold text-slate-800">
                                        {assignment.teacher.name}
                                    </span>
                                </td>

                                <td className="px-5 py-4 text-slate-700">
                                    {assignment.course.name}
                                </td>

                                <td className="px-5 py-4 text-slate-700">
                                    {assignment.school_class.name}
                                </td>

                                <td className="px-5 py-4 text-[13px] text-slate-500 tabular-nums">
                                    {assignment.academic_year.name}
                                </td>

                                <td className="px-5 py-3">
                                    <div className="flex justify-end">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Aksi penugasan ${assignment.teacher.name}`}
                                                    className="size-8 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                >
                                                    <Ellipsis className="size-4" />
                                                </Button>
                                            </DropdownMenuTrigger>

                                            <DropdownMenuContent
                                                align="end"
                                                sideOffset={6}
                                                className="w-44"
                                            >
                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onDetail(assignment)
                                                    }
                                                    className="gap-2.5"
                                                >
                                                    <Eye className="size-4 text-slate-500" />
                                                    Lihat detail
                                                </DropdownMenuItem>

                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onEdit(assignment)
                                                    }
                                                    className="gap-2.5"
                                                >
                                                    <Pencil className="size-4 text-slate-500" />
                                                    Ubah penugasan
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />

                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onDelete(assignment)
                                                    }
                                                    className="gap-2.5 text-rose-600 focus:bg-rose-50 focus:text-rose-600"
                                                >
                                                    <Trash2 className="size-4" />
                                                    Hapus penugasan
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {assignments.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-16 text-center"
                                >
                                    <p className="text-sm font-medium text-slate-700">
                                        Penugasan tidak ditemukan
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Coba ubah kata kunci atau filter
                                        pencarian.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500 tabular-nums">
                    {assignments.total > 0 ? (
                        <>
                            Menampilkan{' '}
                            <span className="font-medium text-slate-700">
                                {assignments.from}–{assignments.to}
                            </span>{' '}
                            dari{' '}
                            <span className="font-medium text-slate-700">
                                {assignments.total}
                            </span>{' '}
                            penugasan
                        </>
                    ) : (
                        'Belum ada data penugasan'
                    )}
                </p>

                <nav
                    aria-label="Navigasi halaman penugasan"
                    className="flex flex-wrap items-center gap-1"
                >
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-md text-slate-500"
                        aria-label="Halaman sebelumnya"
                        disabled={currentPage <= 1}
                        onClick={() => onPageChange(currentPage - 1)}
                    >
                        <ChevronLeft className="size-4" />
                    </Button>

                    {pageStart > 1 && (
                        <>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8 rounded-md text-xs tabular-nums"
                                onClick={() => onPageChange(1)}
                            >
                                1
                            </Button>

                            {showLeadingEllipsis && (
                                <span className="px-1 text-xs text-slate-400">
                                    …
                                </span>
                            )}
                        </>
                    )}

                    {visiblePages.map((page) => (
                        <Button
                            key={page}
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Halaman ${page}`}
                            aria-current={
                                page === currentPage ? 'page' : undefined
                            }
                            className={
                                page === currentPage
                                    ? 'size-8 rounded-md bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 hover:text-white'
                                    : 'size-8 rounded-md text-xs text-slate-600 tabular-nums hover:bg-slate-100'
                            }
                            onClick={() => onPageChange(page)}
                        >
                            {page}
                        </Button>
                    ))}

                    {showTrailingEllipsis && (
                        <span className="px-1 text-xs text-slate-400">
                            …
                        </span>
                    )}

                    {pageStart + visiblePages.length - 1 < lastPage && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 rounded-md text-xs tabular-nums"
                            onClick={() => onPageChange(lastPage)}
                        >
                            {lastPage}
                        </Button>
                    )}

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-md text-slate-500"
                        aria-label="Halaman berikutnya"
                        disabled={currentPage >= lastPage}
                        onClick={() => onPageChange(currentPage + 1)}
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </nav>
            </div>
        </>
    );
}
