import type { FormEvent } from 'react';

import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    AssignmentOption,
    MaterialFilters,
} from '@/types/learning-material';

type Props = {
    assignments: AssignmentOption[];
    filters: MaterialFilters;
    search: string;
    onSearchChange: (search: string) => void;
    onSearchSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onFilterChange: (filters: Partial<MaterialFilters>) => void;
};

const EMPTY_FILTER = '__all__';

const FIELD =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors placeholder:text-slate-400 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

export function MaterialFilters({
    assignments,
    filters,
    search,
    onSearchChange,
    onSearchSubmit,
    onFilterChange,
}: Props) {
    return (
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-[minmax(14rem,1fr)_12rem_16rem_auto] md:items-center md:px-6">
            <form onSubmit={onSearchSubmit} className="min-w-0">
                <Input
                    aria-label="Cari materi"
                    className={FIELD}
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Cari judul atau deskripsi..."
                />
            </form>

            <Select
                value={filters.status || EMPTY_FILTER}
                onValueChange={(value) =>
                    onFilterChange({
                        status: value === EMPTY_FILTER ? '' : value,
                    })
                }
            >
                <SelectTrigger
                    className={FIELD}
                    aria-label="Filter status materi"
                >
                    <SelectValue placeholder="Semua status" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value={EMPTY_FILTER}>Semua Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Dipublikasikan</SelectItem>
                </SelectContent>
            </Select>

            <Select
                value={
                    filters.assignment_id === ''
                        ? EMPTY_FILTER
                        : String(filters.assignment_id)
                }
                onValueChange={(value) =>
                    onFilterChange({
                        assignment_id:
                            value === EMPTY_FILTER ? '' : Number(value),
                    })
                }
            >
                <SelectTrigger
                    className={FIELD}
                    aria-label="Filter kelas dan mata pelajaran"
                >
                    <SelectValue placeholder="Semua penugasan" />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value={EMPTY_FILTER}>
                        Semua Penugasan
                    </SelectItem>

                    {assignments.map((assignment) => (
                        <SelectItem
                            key={assignment.id}
                            value={String(assignment.id)}
                        >
                            {assignment.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
