import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    AcademicYearOption,
    AssignmentFilterValues,
} from '@/types/teacher-assignment';

const FIELD =
    'h-10 w-full rounded-lg border-slate-200 bg-white shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

type Props = {
    values: AssignmentFilterValues;
    academicYears: AcademicYearOption[];
    levels: string[];
    onChange: (values: AssignmentFilterValues) => void;
};

function getAcademicYearLabel(year: AcademicYearOption) {
    return year.semester ? `${year.name} (${year.semester})` : year.name;
}

export function AssignmentFilters({
    values,
    academicYears,
    levels,
    onChange,
}: Props) {
    return (
        <div
            role="group"
            aria-label="Filter penugasan guru"
            className="grid gap-3 border-y border-slate-200 bg-slate-50/40 px-5 py-4 md:grid-cols-12"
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
                    className={`${FIELD} pl-9`}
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
                            <SelectItem key={year.id} value={String(year.id)}>
                                {getAcademicYearLabel(year)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="md:col-span-3">
                <Select
                    value={values.level}
                    onValueChange={(level) => onChange({ ...values, level })}
                >
                    <SelectTrigger
                        aria-label="Filter tingkat kelas"
                        className={FIELD}
                    >
                        <SelectValue placeholder="Semua Kelas" />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="all">Semua Kelas</SelectItem>

                        {levels.map((level) => (
                            <SelectItem key={level} value={level}>
                                Tingkat {level}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}