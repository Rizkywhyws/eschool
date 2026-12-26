
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Trash2,
} from 'lucide-react';

import { panel } from '@/components/admin/panel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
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
    const actions = [
        {
            label: 'Lihat detail',
            icon: Eye,
            onClick: onDetail,
        },
        {
            label: 'Ubah',
            icon: Pencil,
            onClick: onEdit,
        },
        {
            label: 'Hapus',
            icon: Trash2,
            onClick: onDelete,
        },
    ] as const;

    return (
        <section className={cn(panel, 'overflow-hidden')}>
            <header className="flex items-center gap-3 p-5">
                <div>
                    <h2 className="text-base font-bold tracking-tight">
                        Daftar Penugasan Guru
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        {assignments.total} penugasan terdaftar.
                    </p>
                </div>
            </header>

            <div className="overflow-x-auto border-t border-border/70">
                <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-slate-50/80 text-[11px] tracking-wider text-muted-foreground uppercase dark:bg-muted/40">
                        <tr>
                            <th
                                scope="col"
                                className="px-5 py-3 font-semibold"
                            >
                                Nama Guru
                            </th>
                            <th
                                scope="col"
                                className="px-5 py-3 font-semibold"
                            >
                                Mata Pelajaran
                            </th>
                            <th
                                scope="col"
                                className="px-5 py-3 font-semibold"
                            >
                                Kelas
                            </th>
                            <th
                                scope="col"
                                className="px-5 py-3 font-semibold"
                            >
                                Tahun Ajaran
                            </th>
                            <th
                                scope="col"
                                className="w-40 px-5 py-3 text-right font-semibold"
                            >
                                Aksi
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border/70">
                        {assignments.data.map((assignment) => (
                            <tr
                                key={assignment.id}
                                className="transition-colors hover:bg-blue-50/40 dark:hover:bg-muted/40"
                            >
                                <td className="px-5 py-3.5 font-semibold whitespace-nowrap">
                                    {assignment.teacher.name}
                                </td>

                                <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                                    {assignment.course.name}
                                </td>

                                <td className="px-5 py-3.5">
                                    <span className="inline-flex rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
                                        {assignment.school_class.name}
                                    </span>
                                </td>

                                <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                                    {assignment.academic_year.name}
                                </td>

                                <td className="px-5 py-2.5">
                                    <div className="flex justify-end gap-1">
                                        {actions.map(
                                            ({ label, icon: Icon, onClick }) => (
                                                <Button
                                                    key={label}
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    title={label}
                                                    aria-label={`${label} penugasan ${assignment.teacher.name}`}
                                                    className={cn(
                                                        'rounded-lg text-muted-foreground hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-muted',
                                                        label === 'Hapus' &&
                                                            'hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10',
                                                    )}
                                                    onClick={() =>
                                                        onClick(assignment)
                                                    }
                                                >
                                                    <Icon />
                                                </Button>
                                            ),
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {assignments.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-14 text-center"
                                >
                                    <p className="font-semibold">
                                        Penugasan tidak ditemukan
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Coba ubah kata kunci atau filter
                                        pencarian.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-xs text-muted-foreground">
                <p className="tabular-nums">
                    Menampilkan {assignments.from ?? 0}–
                    {assignments.to ?? 0} dari {assignments.total}{' '}
                    penugasan
                </p>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="rounded-lg"
                        aria-label="Halaman sebelumnya"
                        disabled={assignments.current_page <= 1}
                        onClick={() =>
                            onPageChange(
                                assignments.current_page - 1,
                            )
                        }
                    >
                        <ChevronLeft />
                    </Button>

                    <span className="tabular-nums">
                        {assignments.current_page} /{' '}
                        {assignments.last_page}
                    </span>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="rounded-lg"
                        aria-label="Halaman berikutnya"
                        disabled={
                            assignments.current_page >=
                            assignments.last_page
                        }
                        onClick={() =>
                            onPageChange(
                                assignments.current_page + 1,
                            )
                        }
                    >
                        <ChevronRight />
                    </Button>
                </div>
            </div>
        </section>
    );
}
