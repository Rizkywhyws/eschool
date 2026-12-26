import { Search } from 'lucide-react';
import { panel } from '@/components/admin/panel';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { CLASS_LEVELS } from '@/types/school-class';

export type ClassFilterValues = {
    search: string;
    level: string;
    year: string;
};

export const ALL = 'all';

const FIELD =
    'h-10 w-full rounded-xl border-slate-200 bg-slate-50/60 data-[size=default]:h-10 dark:border-input dark:bg-transparent';

type Props = {
    values: ClassFilterValues;
    academicYears: string[];
    onChange: (values: ClassFilterValues) => void;
};

export function ClassFilters({ values, academicYears, onChange }: Props) {
    return (
        <section
            aria-label="Filter kelas"
            className={cn(panel, 'grid gap-3 p-4 md:grid-cols-[2fr_1fr_1fr]')}
        >
            <div className="relative">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                    type="search"
                    aria-label="Cari nama kelas atau wali kelas"
                    placeholder="Cari nama kelas atau wali kelas"
                    className={cn(FIELD, 'pl-9')}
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
                    aria-label="Filter tingkat kelas"
                    className={FIELD}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={ALL}>Semua Tingkat</SelectItem>
                    {CLASS_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                            Tingkat {level}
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
                    <SelectItem value={ALL}>Semua Tahun Ajaran</SelectItem>
                    {academicYears.map((year) => (
                        <SelectItem key={year} value={year}>
                            {year}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </section>
    );
}
