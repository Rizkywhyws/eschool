import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Ellipsis,
    List,
    Pencil,
    Trash2,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { panel } from '@/components/admin/panel';
import { ScheduleWeekView } from '@/components/admin/schedules/schedule-week-view';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { DAYS } from '@/types/schedule';
import type { PaginatedSchedules, Schedule } from '@/types/schedule';

const COLUMNS = [
    'Hari',
    'Waktu',
    'Kelas',
    'Mata Pelajaran',
    'Guru Pengampu',
    'Ruang',
    'Aksi',
];

const PER_PAGE_OPTIONS = [20, 30, 50];

export type ScheduleView = 'table' | 'week';

type SchedulePagination = PaginatedSchedules & {
    per_page?: number;
    from?: number | null;
    to?: number | null;
    total?: number;
};

type Props = {
    schedules: SchedulePagination;
    weeklySchedules?: Schedule[] | null;
    filters?: ReactNode;
    view: ScheduleView;
    perPage: number;
    onViewChange: (view: ScheduleView) => void;
    onPerPageChange: (value: number) => void;
    onEdit: (schedule: Schedule) => void;
    onDelete: (schedule: Schedule) => void;
    onPageChange: (page: number) => void;
};

export function ScheduleTable({
    schedules,
    weeklySchedules,
    filters,
    view,
    perPage,
    onViewChange,
    onPerPageChange,
    onEdit,
    onDelete,
    onPageChange,
}: Props) {
    const total = schedules.total ?? schedules.data.length;

    const from =
        schedules.from ??
        (total > 0 ? (schedules.current_page - 1) * perPage + 1 : 0);

    const to =
        schedules.to ?? Math.min(schedules.current_page * perPage, total);

    const lastPage = Math.max(1, schedules.last_page);

    return (
        <section className={cn(panel, 'overflow-hidden bg-white')}>
            <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Daftar Jadwal
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Kelola dan pantau jadwal pelajaran sekolah.
                    </p>
                </div>

                <div
                    className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-1"
                    role="group"
                    aria-label="Tampilan jadwal"
                >
                    <button
                        type="button"
                        aria-pressed={view === 'table'}
                        onClick={() => onViewChange('table')}
                        className={cn(
                            'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors',
                            view === 'table'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800',
                        )}
                    >
                        <List className="size-3.5" />
                        Tabel
                    </button>

                    <button
                        type="button"
                        aria-pressed={view === 'week'}
                        onClick={() => onViewChange('week')}
                        className={cn(
                            'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors',
                            view === 'week'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800',
                        )}
                    >
                        <CalendarDays className="size-3.5" />
                        Mingguan
                    </button>
                </div>
            </header>

            {filters}

            {view === 'table' ? (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left text-sm">
                            <thead className="border-y border-slate-200 bg-slate-50/70">
                                <tr>
                                    {COLUMNS.map((column) => (
                                        <th
                                            key={column}
                                            scope="col"
                                            className={cn(
                                                'px-5 py-3.5 text-xs font-medium text-slate-500',
                                                column === 'Aksi' &&
                                                    'text-right',
                                            )}
                                        >
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {schedules.data.map((schedule) => (
                                    <tr
                                        key={schedule.id}
                                        className="transition-colors hover:bg-slate-50/60"
                                    >
                                        <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                                            {DAYS[schedule.day - 1]}
                                        </td>

                                        <td className="px-5 py-4 font-mono text-[13px] whitespace-nowrap text-slate-600 tabular-nums">
                                            {schedule.start_time} –{' '}
                                            {schedule.end_time}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-semibold text-slate-800">
                                                {schedule.assignment.class_name}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {
                                                    schedule.assignment
                                                        .academic_year
                                                }
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-sm font-medium text-slate-700">
                                            {schedule.assignment.course_name}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {schedule.assignment.teacher_name}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-500">
                                            {schedule.room ?? '–'}
                                        </td>

                                        <td className="px-5 py-3">
                                            <div className="flex justify-end">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Aksi jadwal ${schedule.assignment.course_name}`}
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
                                                                onEdit(schedule)
                                                            }
                                                            className="gap-2.5 text-sm"
                                                        >
                                                            <Pencil className="size-4 text-slate-500" />
                                                            Ubah jadwal
                                                        </DropdownMenuItem>

                                                        <DropdownMenuSeparator />

                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                onDelete(
                                                                    schedule,
                                                                )
                                                            }
                                                            className="gap-2.5 text-sm text-rose-600 focus:bg-rose-50 focus:text-rose-600"
                                                        >
                                                            <Trash2 className="size-4" />
                                                            Hapus jadwal
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {schedules.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={COLUMNS.length}
                                            className="px-5 py-16 text-center"
                                        >
                                            <p className="text-sm font-medium text-slate-700">
                                                Jadwal tidak ditemukan
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                Coba ubah kata kunci atau filter
                                                pencarian.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <footer className="flex flex-col gap-4 border-t border-slate-200 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span>Menampilkan</span>

                            <Select
                                value={String(perPage)}
                                onValueChange={(value) =>
                                    onPerPageChange(Number(value))
                                }
                            >
                                <SelectTrigger
                                    aria-label="Jumlah jadwal per halaman"
                                    className="h-8 w-[72px] rounded-md border-slate-200 bg-white text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {PER_PAGE_OPTIONS.map((option) => (
                                        <SelectItem
                                            key={option}
                                            value={String(option)}
                                        >
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <span>data per halaman</span>

                            <span className="hidden text-slate-300 sm:inline">
                                |
                            </span>

                            <span className="tabular-nums">
                                {from}–{to} dari {total} jadwal
                            </span>
                        </div>

                        <div className="flex items-center justify-end gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8 rounded-md"
                                aria-label="Halaman pertama"
                                title="Halaman pertama"
                                disabled={schedules.current_page <= 1}
                                onClick={() => onPageChange(1)}
                            >
                                <ChevronsLeft className="size-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8 rounded-md"
                                aria-label="Halaman sebelumnya"
                                disabled={schedules.current_page <= 1}
                                onClick={() =>
                                    onPageChange(schedules.current_page - 1)
                                }
                            >
                                <ChevronLeft className="size-4" />
                            </Button>

                            <span className="min-w-16 px-2 text-center text-xs text-slate-600 tabular-nums">
                                {schedules.current_page} / {lastPage}
                            </span>

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8 rounded-md"
                                aria-label="Halaman berikutnya"
                                disabled={schedules.current_page >= lastPage}
                                onClick={() =>
                                    onPageChange(schedules.current_page + 1)
                                }
                            >
                                <ChevronRight className="size-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8 rounded-md"
                                aria-label="Halaman terakhir"
                                title="Halaman terakhir"
                                disabled={schedules.current_page >= lastPage}
                                onClick={() => onPageChange(lastPage)}
                            >
                                <ChevronsRight className="size-4" />
                            </Button>
                        </div>
                    </footer>
                </>
            ) : weeklySchedules === undefined || weeklySchedules === null ? (
                <div className="border-t border-slate-200 px-5 py-12 text-center">
                    <p className="text-sm font-medium text-slate-700">
                        Data jadwal mingguan belum tersedia.
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        Controller perlu mengirim seluruh jadwal sesuai filter
                        yang aktif.
                    </p>
                </div>
            ) : (
                <>
                    <ScheduleWeekView
                        schedules={weeklySchedules}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />

                    <footer className="border-t border-slate-200 px-5 py-3.5">
                        <p className="text-xs text-slate-500 tabular-nums">
                            Menampilkan {weeklySchedules.length} jadwal mingguan
                            sesuai filter.
                        </p>
                    </footer>
                </>
            )}
        </section>
    );
}
