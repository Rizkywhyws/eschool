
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
import type {
    AcademicYearOption,
    AssignmentFilterValues,
} from '@/types/teacher-assignment';

const FIELD =
    'h-10 w-full rounded-xl border-slate-200 bg-slate-50/60 data-[size=default]:h-10 dark:border-input dark:bg-transparent';

type Props = {
    values: AssignmentFilterValues;
    academicYears: AcademicYearOption[];
    levels: string[];
    onChange: (values: AssignmentFilterValues) => void;
};

function getAcademicYearLabel(year: AcademicYearOption) {
    return year.semester
        ? `${year.name} (${year.semester})`
        : year.name;
}

export function AssignmentFilters({
    values,
    academicYears,
    levels,
    onChange,
}: Props) {
    return (
        <section
            aria-label="Filter penugasan guru"
            className={cn(
                panel,
                'grid gap-3 p-4 md:grid-cols-12',
            )}
        >
            <div className="relative md:col-span-6">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                    type="search"
                    aria-label="Cari penugasan"
                    placeholder="Cari nama guru, mata pelajaran, atau kelas..."
                    className={cn(FIELD, 'pl-9')}
                    value={values.search}
                    onChange={(event) =>
                        onChange({
                            ...values,
                            search: event.target.value,
                        })
                    }
                />
            </div>

            <div className="md:col-span-3">
                <Select
                    value={values.academicYearId}
                    onValueChange={(academicYearId) =>
                        onChange({ ...values, academicYearId })
                    }
                >
                    <SelectTrigger
                        aria-label="Filter tahun ajaran"
                        className={FIELD}
                    >
                        <SelectValue placeholder="Semua Tahun Ajaran" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="all">
                            Semua Tahun Ajaran
                        </SelectItem>

                        {academicYears.map((year) => (
                            <SelectItem
                                key={year.id}
                                value={String(year.id)}
                            >
                                {getAcademicYearLabel(year)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="md:col-span-3">
                <Select
                    value={values.level}
                    onValueChange={(level) =>
                        onChange({ ...values, level })
                    }
                >
                    <SelectTrigger
                        aria-label="Filter tingkat kelas"
                        className={FIELD}
                    >
                        <SelectValue placeholder="Semua Kelas" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="all">
                            Semua Kelas
                        </SelectItem>

                        {levels.map((level) => (
                            <SelectItem key={level} value={level}>
                                Tingkat {level}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </section>
    );
}
