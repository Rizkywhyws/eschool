import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { UserFilterValues } from '@/hooks/use-user-filters';

const FIELD =
    'h-10 w-full rounded-lg border-slate-200 bg-white shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

type Props = {
    values: UserFilterValues;
    onChange: (values: UserFilterValues) => void;
};

export function UserFilters({ values, onChange }: Props) {
    return (
        <div
            role="group"
            aria-label="Filter pengguna"
            className="grid gap-3 border-y border-slate-200 bg-slate-50/40 px-5 py-4 md:grid-cols-[2fr_1fr_1fr]"
        >
            <div className="relative">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                    type="search"
                    aria-label="Cari pengguna"
                    placeholder="Cari nama, email, atau ID pengguna"
                    className={`${FIELD} pl-9`}
                    value={values.search}
                    onChange={(e) =>
                        onChange({ ...values, search: e.target.value })
                    }
                />
            </div>

            <Select
                value={values.role}
                onValueChange={(role) => onChange({ ...values, role })}
            >
                <SelectTrigger aria-label="Filter peran" className={FIELD}>
                    <SelectValue />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="all">Semua Peran</SelectItem>
                    <SelectItem value="guru">Guru</SelectItem>
                    <SelectItem value="murid">Murid</SelectItem>
                </SelectContent>
            </Select>

            <Select
                value={values.status}
                onValueChange={(status) => onChange({ ...values, status })}
            >
                <SelectTrigger aria-label="Filter status" className={FIELD}>
                    <SelectValue />
                </SelectTrigger>

                <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Nonaktif</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}
