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
import type { UserFilterValues } from '@/hooks/use-user-filters';
import { cn } from '@/lib/utils';

const FIELD =
    'h-10 w-full rounded-xl border-slate-200 bg-slate-50/60 data-[size=default]:h-10 dark:border-input dark:bg-transparent';

type Props = {
    values: UserFilterValues;
    onChange: (values: UserFilterValues) => void;
};

export function UserFilters({ values, onChange }: Props) {
    return (
        <section
            aria-label="Filter pengguna"
            className={cn(panel, 'grid gap-3 p-4 md:grid-cols-[2fr_1fr_1fr]')}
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
                    className={cn(FIELD, 'pl-9')}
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
        </section>
    );
}
