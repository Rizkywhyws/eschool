
import { Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DAYS } from '@/types/schedule';
import type { Schedule } from '@/types/schedule';

type Props = {
    schedules: Schedule[];
    onEdit: (schedule: Schedule) => void;
    onDelete: (schedule: Schedule) => void;
};

export function ScheduleWeekView({
    schedules,
    onEdit,
    onDelete,
}: Props) {
    const days = DAYS.map((day, index) => ({
        day,
        schedules: schedules
            .filter((schedule) => schedule.day === index + 1)
            .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    }));

    return (
        <div className="grid grid-cols-1 divide-y divide-slate-100 border-t border-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-5">
            {days.map(({ day, schedules: daySchedules }) => (
                <section key={day} className="min-w-0 p-3">
                    <header className="mb-3 flex items-center justify-between gap-2 px-1">
                        <h3 className="text-sm font-semibold text-slate-800">
                            {day}
                        </h3>

                        <span className="text-[11px] text-slate-400 tabular-nums">
                            {daySchedules.length} jadwal
                        </span>
                    </header>

                    <div className="space-y-2">
                        {daySchedules.map((schedule) => (
                            <article
                                key={schedule.id}
                                className="rounded-lg border border-slate-200 border-l-[3px] border-l-blue-400 bg-white px-3 py-3 transition-colors hover:bg-slate-50/60"
                            >
                                <p className="text-[11px] font-semibold text-blue-700 tabular-nums">
                                    {schedule.start_time} – {schedule.end_time}
                                </p>

                                <h4 className="mt-1.5 break-words text-sm font-semibold leading-5 text-slate-800">
                                    {schedule.assignment.course_name}
                                </h4>

                                <p className="mt-1 text-xs text-slate-600">
                                    {schedule.assignment.class_name}
                                </p>

                                <p className="mt-1 truncate text-[11px] text-slate-500">
                                    {schedule.assignment.teacher_name}
                                </p>

                                {schedule.room && (
                                    <p className="mt-1 text-[11px] text-slate-400">
                                        Ruang {schedule.room}
                                    </p>
                                )}

                                <div className="mt-2 flex justify-end gap-1 border-t border-slate-100 pt-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        title="Ubah jadwal"
                                        aria-label={`Ubah jadwal ${schedule.assignment.course_name}`}
                                        className="size-7 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                                        onClick={() => onEdit(schedule)}
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        title="Hapus jadwal"
                                        aria-label={`Hapus jadwal ${schedule.assignment.course_name}`}
                                        className="size-7 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                        onClick={() => onDelete(schedule)}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            </article>
                        ))}

                        {daySchedules.length === 0 && (
                            <p className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-400">
                                Tidak ada jadwal.
                            </p>
                        )}
                    </div>
                </section>
            ))}
        </div>
    );
}
