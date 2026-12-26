import { BookOpen, ClipboardCheck, School, UsersRound } from 'lucide-react';
import { panel } from '@/components/admin/dashboard/panel';

export type Grade = {
    name: string;
    groups: number;
    students: number;
};

type Props = {
    academicYear: string;
    grades: Grade[];
    assignmentCoverage: number;
    materialCount: number;
};

export function ClassDistribution({
    academicYear,
    grades,
    assignmentCoverage,
    materialCount,
}: Props) {
    const totalStudents = grades.reduce(
        (sum, grade) => sum + grade.students,
        0,
    );
    const totalGroups = grades.reduce((sum, grade) => sum + grade.groups, 0);
    const average = (
        totalGroups > 0 ? totalStudents / totalGroups : 0
    ).toLocaleString('id-ID', { maximumFractionDigits: 1 });

    const summary = [
        {
            label: 'Rata-rata murid / kelas',
            value: average,
            suffix: 'Murid',
            icon: UsersRound,
        },
        {
            label: 'Penugasan guru',
            value: String(assignmentCoverage),
            suffix: '% Terisi',
            icon: ClipboardCheck,
        },
        {
            label: 'Materi terunggah',
            value: String(materialCount),
            suffix: 'Dokumen',
            icon: BookOpen,
        },
    ];

    return (
        <section className={`${panel} flex flex-col gap-5 p-5 xl:col-span-7`}>
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                        <School className="size-5" />
                    </span>

                    <div>
                        <span className="text-[10px] font-semibold tracking-wider text-blue-700 uppercase">
                            Data Akademik
                        </span>

                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                            Distribusi Kelas
                        </h2>

                        <p className="text-xs text-slate-500">
                            Sebaran murid berdasarkan tingkat kelas.
                        </p>
                    </div>
                </div>

                <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700">
                    TA {academicYear}
                </span>
            </header>

            <div className="flex flex-col gap-3">
                {grades.map(({ name, groups, students }) => {
                    const percentage =
                        totalStudents > 0
                            ? (students / totalStudents) * 100
                            : 0;

                    return (
                        <div
                            key={name}
                            className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-colors hover:border-blue-200 hover:bg-blue-50/40"
                        >
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-white text-sm font-bold text-blue-700">
                                    {name.replace('Kelas ', '')}
                                </span>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-800">
                                        {name}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        {groups} rombongan belajar
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-lg leading-tight font-bold text-slate-900 tabular-nums">
                                        {students.toLocaleString('id-ID')}
                                    </p>

                                    <p className="text-[11px] text-slate-500">
                                        Murid
                                    </p>
                                </div>
                            </div>

                            <div className="mt-3 flex items-center gap-3">
                                <div
                                    role="progressbar"
                                    aria-label={`Proporsi murid ${name}`}
                                    aria-valuenow={Math.round(percentage)}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/70"
                                >
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>

                                <span className="w-12 text-right text-[11px] font-semibold text-blue-700 tabular-nums">
                                    {percentage.toLocaleString('id-ID', {
                                        maximumFractionDigits: 1,
                                    })}
                                    %
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {summary.map(({ label, value, suffix, icon: Icon }) => (
                    <div
                        key={label}
                        className="rounded-xl border border-slate-100 p-3.5"
                    >
                        <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <Icon className="size-4" />
                        </span>

                        <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
                            {value}{' '}
                            <span className="text-[11px] font-medium text-slate-500">
                                {suffix}
                            </span>
                        </p>

                        <p className="text-[11px] text-slate-500">{label}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
