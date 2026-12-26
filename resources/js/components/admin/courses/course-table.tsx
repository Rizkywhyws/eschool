import { ChevronLeft, ChevronRight, Eye, Pencil, Trash2 } from 'lucide-react';
import { panel } from '@/components/admin/panel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Course, PaginatedCourse } from '@/types/course';

type Props = {
    courses: PaginatedCourse;
    onDetail: (course: Course) => void;
    onEdit: (course: Course) => void;
    onDelete: (course: Course) => void;
    onPageChange: (page: number) => void;
};

export function CourseTable({
    courses,
    onDetail,
    onEdit,
    onDelete,
    onPageChange,
}: Props) {
    const actions = [
        ['Lihat detail', Eye, onDetail],
        ['Ubah', Pencil, onEdit],
        ['Hapus', Trash2, onDelete],
    ] as const;

    return (
        <section className={cn(panel, 'overflow-hidden')}>
            <header className="flex items-center gap-3 p-5">
                <div>
                    <h2 className="text-base font-bold tracking-tight">
                        Daftar Mata Pelajaran
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        {courses.total} mata pelajaran terdaftar.
                    </p>
                </div>
            </header>

            <div className="overflow-x-auto border-t border-border/70">
                <table className="w-full min-w-xl text-left text-sm">
                    <thead className="bg-slate-50/80 text-[11px] tracking-wider text-muted-foreground uppercase dark:bg-muted/40">
                        <tr>
                            <th
                                scope="col"
                                className="w-44 px-5 py-3 font-semibold"
                            >
                                Kode
                            </th>
                            <th scope="col" className="px-5 py-3 font-semibold">
                                Mata Pelajaran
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
                        {courses.data.map((course) => (
                            <tr
                                key={course.id}
                                className="transition-colors hover:bg-blue-50/40 dark:hover:bg-muted/40"
                            >
                                <td className="px-5 py-3.5">
                                    <span className="inline-flex rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
                                        {course.code}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5 font-semibold">
                                    {course.name}
                                </td>
                                <td className="px-5 py-2.5">
                                    <div className="flex justify-end gap-1">
                                        {actions.map(
                                            ([label, Icon, action]) => (
                                                <Button
                                                    key={label}
                                                    variant="ghost"
                                                    size="icon"
                                                    title={label}
                                                    aria-label={`${label} ${course.name}`}
                                                    className={cn(
                                                        'rounded-lg text-muted-foreground hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-muted',
                                                        label === 'Hapus' &&
                                                            'hover:bg-red-50 hover:text-red-600',
                                                    )}
                                                    onClick={() =>
                                                        action(course)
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

                        {courses.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={3}
                                    className="px-5 py-14 text-center"
                                >
                                    <p className="font-semibold">
                                        Mata pelajaran tidak ditemukan
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Coba ubah kata kunci pencarian.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-xs text-muted-foreground">
                <p className="tabular-nums">
                    Menampilkan {courses.from ?? 0}–{courses.to ?? 0} dari{' '}
                    {courses.total} mata pelajaran
                </p>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-lg"
                        aria-label="Halaman sebelumnya"
                        disabled={courses.current_page <= 1}
                        onClick={() => onPageChange(courses.current_page - 1)}
                    >
                        <ChevronLeft />
                    </Button>
                    <span className="tabular-nums">
                        {courses.current_page} / {courses.last_page}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-lg"
                        aria-label="Halaman berikutnya"
                        disabled={courses.current_page >= courses.last_page}
                        onClick={() => onPageChange(courses.current_page + 1)}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            </div>
        </section>
    );
}
