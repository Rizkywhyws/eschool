
import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import { DAYS } from '@/types/schedule';
import type {
    AssignmentOption,
    ScheduleFilterValues,
} from '@/types/schedule';

type Props = {
    values: ScheduleFilterValues;
    assignments: AssignmentOption[];
    onChange: (values: ScheduleFilterValues) => void;
};

const FIELD =
    'h-10 w-full rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

export function ScheduleFilters({
    values,
    assignments,
    onChange,
}: Props) {
    const unique = (pairs: [number, string][]) =>
        [...new Map(pairs)].map(([id, label]) => [
            String(id),
            label,
        ]);

    const selects = [
        [
            'class_id',
            'Semua Kelas',
            unique(
                assignments.map((a) => [
                    a.class_id,
                    `${a.class_name} · ${a.academic_year}`,
                ]),
            ),
        ],
        [
            'teacher_id',
            'Semua Guru',
            unique(
                assignments.map((a) => [
                    a.teacher_id,
                    a.teacher_name,
                ]),
            ),
        ],
        [
            'course_id',
            'Semua Mapel',
            unique(
                assignments.map((a) => [
                    a.course_id,
                    a.course_name,
                ]),
            ),
        ],
        [
            'day',
            'Semua Hari',
            DAYS.map((day, index) => [String(index + 1), day]),
        ],
    ] as const;

    return (
        <div
            role="group"
            aria-label="Filter jadwal"
            className="grid gap-3 border-y border-slate-200 bg-slate-50/40 px-5 py-4 sm:grid-cols-2 lg:grid-cols-[1.25fr_repeat(4,minmax(0,1fr))]"
        >
            <div className="relative sm:col-span-2 lg:col-span-1">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                />

                <Input
                    type="search"
                    aria-label="Cari jadwal"
                    placeholder="Cari jadwal..."
                    className={`${FIELD} pl-9 placeholder:text-slate-400`}
                    value={values.search}
                    onChange={(e) =>
                        onChange({
                            ...values,
                            search: e.target.value,
                        })
                    }
                />
            </div>

            {selects.map(([key, allLabel, options]) => (
                <Select
                    key={key}
                    value={values[key]}
                    onValueChange={(value) =>
                        onChange({
                            ...values,
                            [key]: value,
                        })
                    }
                >
                    <SelectTrigger
                        aria-label={allLabel}
                        className={FIELD}
                    >
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="all">
                            {allLabel}
                        </SelectItem>

                        {options.map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ))}
        </div>
    );
}
