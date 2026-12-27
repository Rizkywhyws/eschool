
import {
    Bar,
    BarChart,
    CartesianGrid,
    LabelList,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import { panel } from '@/components/admin/dashboard/panel';
import { cn } from '@/lib/utils';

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

const numberFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
});

const chartFont = 'Poppins, sans-serif';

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

    const totalGroups = grades.reduce(
        (sum, grade) => sum + grade.groups,
        0,
    );

    const average =
        totalGroups > 0
            ? numberFormatter.format(totalStudents / totalGroups)
            : '0';

    const maxStudents = Math.max(0, ...grades.map((grade) => grade.students));

    const chartMax = Math.max(
        10,
        Math.ceil((maxStudents * 1.15) / 10) * 10,
    );

    const chartHeight = Math.max(190, grades.length * 64 + 32);

    const summary = [
        {
            label: 'Rata-rata murid per kelas',
            value: average,
            suffix: 'Murid',
        },
        {
            label: 'Penugasan guru',
            value: numberFormatter.format(assignmentCoverage),
            suffix: '% Terisi',
        },
        {
            label: 'Materi terunggah',
            value: numberFormatter.format(materialCount),
            suffix: 'Dokumen',
        },
    ];

    return (
        <section
            aria-labelledby="class-distribution-title"
            className={cn(
                panel,
                'flex min-w-0 flex-col gap-5 p-5',
                'xl:col-span-7',
            )}
        >
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2
                        id="class-distribution-title"
                        className="text-base font-semibold tracking-tight text-slate-900"
                    >
                        Distribusi Kelas
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                        Sebaran murid berdasarkan tingkat kelas.
                    </p>
                </div>

                <span className="rounded-md border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 tabular-nums">
                    {academicYear}
                </span>
            </header>

            {grades.length > 0 ? (
                <div className="border-y border-slate-100 py-3">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-600">
                            Jumlah murid per tingkat
                        </p>

                        <p className="text-xs text-slate-500 tabular-nums">
                            {numberFormatter.format(totalStudents)} murid
                            <span className="mx-1.5 text-slate-300">·</span>
                            {numberFormatter.format(totalGroups)} rombel
                        </p>
                    </div>

                    <div
                        className="w-full"
                        style={{
                            height: chartHeight,
                            fontFamily: chartFont,
                        }}
                        role="img"
                        aria-label="Grafik jumlah murid berdasarkan tingkat kelas"
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={grades}
                                layout="vertical"
                                margin={{
                                    top: 8,
                                    right: 32,
                                    bottom: 0,
                                    left: 0,
                                }}
                                barCategoryGap="38%"
                            >
                                <CartesianGrid
                                    horizontal={false}
                                    vertical
                                    stroke="#E9EEF5"
                                    strokeDasharray="3 5"
                                />

                                <XAxis
                                    type="number"
                                    domain={[0, chartMax]}
                                    tickCount={5}
                                    allowDecimals={false}
                                    tick={{
                                        fill: '#94A3B8',
                                        fontSize: 11,
                                        fontFamily: chartFont,
                                        fontWeight: 400,
                                    }}
                                    tickFormatter={(value) =>
                                        numberFormatter.format(Number(value))
                                    }
                                    axisLine={false}
                                    tickLine={false}
                                    tickMargin={10}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={105}
                                    interval={0}
                                    axisLine={false}
                                    tickLine={false}
                                    tickMargin={8}
                                    tick={({ x, y, payload }) => {
                                        const grade = grades.find(
                                            (item) =>
                                                item.name === payload.value,
                                        );

                                        return (
                                            <g fontFamily={chartFont}>
                                                <text
                                                    x={Number(x) - 8}
                                                    y={Number(y) - 3}
                                                    textAnchor="end"
                                                    fill="#334155"
                                                    fontSize={11}
                                                    fontWeight={600}
                                                >
                                                    {payload.value}
                                                </text>

                                                <text
                                                    x={Number(x) - 8}
                                                    y={Number(y) + 12}
                                                    textAnchor="end"
                                                    fill="#94A3B8"
                                                    fontSize={11}
                                                    fontWeight={400}
                                                >
                                                    {grade
                                                        ? `${grade.groups} rombel`
                                                        : ''}
                                                </text>
                                            </g>
                                        );
                                    }}
                                />

                                <Tooltip
                                    cursor={{ fill: '#F8FAFC' }}
                                    contentStyle={{
                                        border: '1px solid #E2E8F0',
                                        borderRadius: '10px',
                                        boxShadow:
                                            '0 4px 16px rgba(15, 23, 42, 0.06)',
                                        padding: '10px 12px',
                                        fontFamily: chartFont,
                                    }}
                                    labelStyle={{
                                        color: '#0F172A',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        marginBottom: 4,
                                        fontFamily: chartFont,
                                    }}
                                    itemStyle={{
                                        color: '#475569',
                                        fontSize: 12,
                                        fontWeight: 400,
                                        fontFamily: chartFont,
                                    }}
                                    formatter={(value) => [
                                        `${numberFormatter.format(Number(value ?? 0))} murid`,
                                        'Jumlah murid',
                                    ]}
                                />

                                <Bar
                                    dataKey="students"
                                    fill="#2F5FB3"
                                    background={{
                                        fill: '#F1F5F9',
                                        radius: 6,
                                    }}
                                    radius={[6, 6, 6, 6]}
                                    barSize={22}
                                    isAnimationActive
                                    animationDuration={500}
                                >
                                    <LabelList
                                        dataKey="students"
                                        position="right"
                                        formatter={(value) =>
                                            numberFormatter.format(
                                                Number(value ?? 0),
                                            )
                                        }
                                        style={{
                                            fill: '#334155',
                                            fontSize: 11,
                                            fontWeight: 500,
                                            fontFamily: chartFont,
                                        }}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            ) : (
                <div className="flex flex-1 items-center justify-center border-y border-slate-100 py-10">
                    <p className="text-sm text-slate-500">
                        Belum ada data distribusi kelas.
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {summary.map(({ label, value, suffix }) => (
                    <div
                        key={label}
                        className="py-3 first:pt-0 last:pb-0 sm:px-3 sm:py-1 sm:first:pl-0 sm:last:pr-0"
                    >
                        <p className="text-lg leading-tight font-semibold text-slate-900 tabular-nums">
                            {value}{' '}
                            <span className="text-xs font-medium text-slate-500">
                                {suffix}
                            </span>
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                            {label}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
