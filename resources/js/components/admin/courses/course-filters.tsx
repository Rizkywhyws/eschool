
import { Search } from "lucide-react";
import { panel } from "@/components/admin/panel";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type CourseFilterValues = {
    search: string;
    sort: string;
};

type Props = {
    values: CourseFilterValues;
    onChange: (values: CourseFilterValues) => void;
};

const FIELD =
    "h-10 w-full rounded-xl border-slate-200 bg-slate-50/60 data-[size=default]:h-10 dark:border-input dark:bg-transparent";

export function CourseFilters({ values, onChange }: Props) {
    return (
        <section
            aria-label="Filter mata pelajaran"
            className={cn(
                panel,
                "grid gap-3 p-4 md:grid-cols-[3fr_1fr]",
            )}
        >
            <div className="relative">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                    type="search"
                    aria-label="Cari mata pelajaran"
                    placeholder="Cari nama atau kode mata pelajaran..."
                    className={cn(FIELD, "pl-9")}
                    value={values.search}
                    onChange={(event) =>
                        onChange({
                            ...values,
                            search: event.target.value,
                        })
                    }
                />
            </div>

            <Select
                value={values.sort}
                onValueChange={(sort) =>
                    onChange({ ...values, sort })
                }
            >
                <SelectTrigger
                    aria-label="Urutkan mata pelajaran berdasarkan"
                    className={FIELD}
                >
                    <SelectValue placeholder="Urutkan berdasarkan" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="name_asc">
                        Nama Mata Pelajaran (A–Z)
                    </SelectItem>
                    <SelectItem value="name_desc">
                        Nama Mata Pelajaran (Z–A)
                    </SelectItem>
                    <SelectItem value="code_asc">
                        Kode Mata Pelajaran (A–Z)
                    </SelectItem>
                    <SelectItem value="code_desc">
                        Kode Mata Pelajaran (Z–A)
                    </SelectItem>
                </SelectContent>
            </Select>
        </section>
    );
}
