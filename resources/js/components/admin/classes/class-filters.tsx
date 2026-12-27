
import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { CLASS_LEVELS } from '@/types/school-class';

export type ClassFilterValues = {
    search: string;
    level: string;
    year: string;
};

export const ALL = 'all';

const FIELD =
    'h-10 w-full rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

type Props = {
    values: ClassFilterValues;
    academicYears: string[];
    onChange: (values: ClassFilterValues) => void;
};

export function ClassFilters({ values, academicYears, onChange }: Props) {
    return (
        <div
            role="group"
            aria-label="Filter kelas"
            className="grid gap-3 border-y border-slate-200 bg-slate-50/40 px-5 py-4 md:grid-cols-[2fr_1fr_1fr]"
        >
            <div className="relative">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                />

                <Input
                    type="search"
                    aria-label="Cari nama kelas atau wali kelas"
                    placeholder="Cari nama kelas atau wali kelas"
                    className={`${FIELD} pl-9 placeholder:text-slate-400`}
                    value={values.search}
                    onChange={(e) =>
                        onChange({ ...values, search: e.target.value })
                    }
                />
            </div>

            <Select
                value={values.level}
                onValueChange={(level) => onChange({ ...values, level })}
            >
                <SelectTrigger
                    aria-label="Filter kelas"
                    className={FIELD}
                >
                    <SelectValue />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value={ALL}>Semua Kelas</SelectItem>

                    {CLASS_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                            Kelas {level}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select
                value={values.year}
                onValueChange={(year) => onChange({ ...values, year })}
            >
                <SelectTrigger
                    aria-label="Filter tahun ajaran"
                    className={FIELD}
                >
                    <SelectValue />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value={ALL}>
                        Semua Tahun Ajaran
                    </SelectItem>

                    {academicYears.map((year) => (
                        <SelectItem key={year} value={year}>
                            {year}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
