import { Pencil, School, Trash2, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { SchoolClass } from "@/types/school-class";

export type ClassAction = "roster" | "edit" | "delete";

const ACTIONS: { type: ClassAction; label: string; icon: LucideIcon }[] = [
    { type: "roster", label: "Daftar murid", icon: Users },
    { type: "edit", label: "Ubah", icon: Pencil },
    { type: "delete", label: "Hapus", icon: Trash2 },
];

const COLUMNS = [
    "Nama Kelas",
    "Tingkat",
    "Tahun Ajaran",
    "Wali Kelas",
    "Jumlah Murid",
    "Aksi",
];

const LEVEL_TONES = {
    X: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    XI: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
    XII: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
};

type Props = {
    classes: SchoolClass[];
    hasAnyClass: boolean;
    onAction: (type: ClassAction, schoolClass: SchoolClass) => void;
};

export function ClassTable({ classes, hasAnyClass, onAction }: Props) {
    return (
        <section className={cn(panel, "overflow-hidden")}>
            <header className="p-5">
                <h2 className="text-base font-bold tracking-tight">
                    Daftar Kelas
                </h2>
                <p className="text-xs text-muted-foreground">
                    Rombongan belajar beserta wali kelas dan jumlah murid.
                </p>
            </header>

            {classes.length === 0 ? (
                <div className="flex flex-col items-center border-t border-border/70 px-4 py-16 text-center">
                    <span className="flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                        <School aria-hidden="true" className="size-8" />
                    </span>
                    <p className="mt-4 font-semibold">
                        {hasAnyClass
                            ? "Kelas tidak ditemukan"
                            : "Belum ada kelas"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {hasAnyClass
                            ? "Ubah kata kunci atau filter pencarian."
                            : "Data kelas akan tampil di sini setelah tersedia."}
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto border-t border-border/70">
                    <table className="w-full min-w-3xl text-left text-sm">
                        <thead className="bg-slate-50/80 text-[11px] tracking-wider text-muted-foreground uppercase dark:bg-muted/40">
                            <tr>
                                {COLUMNS.map((column) => (
                                    <th
                                        key={column}
                                        scope="col"
                                        className="px-5 py-3 font-semibold last:text-right"
                                    >
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                            {classes.map((schoolClass) => (
                                <tr
                                    key={schoolClass.id}
                                    className="transition-colors hover:bg-blue-50/40 dark:hover:bg-muted/40"
                                >
                                    <th
                                        scope="row"
                                        className="px-5 py-3.5 font-semibold"
                                    >
                                        {schoolClass.name}
                                    </th>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={cn(
                                                "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
                                                LEVEL_TONES[schoolClass.level],
                                            )}
                                        >
                                            Tingkat {schoolClass.level}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-muted-foreground tabular-nums">
                                        {schoolClass.academic_year}
                                    </td>
                                    <td
                                        className={cn(
                                            "px-5 py-3.5",
                                            !schoolClass.homeroom_teacher &&
                                                "text-muted-foreground",
                                        )}
                                    >
                                        {schoolClass.homeroom_teacher?.name ??
                                            "Belum ditentukan"}
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold tabular-nums">
                                        {schoolClass.students_count ?? "–"}
                                    </td>
                                    <td className="px-5 py-2.5">
                                        <div className="flex justify-end gap-1">
                                            {ACTIONS.map(
                                                ({
                                                    type,
                                                    label,
                                                    icon: Icon,
                                                }) => (
                                                    <Tooltip key={type}>
                                                        <TooltipTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className={cn(
                                                                    "rounded-lg text-muted-foreground hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-muted",
                                                                    type ===
                                                                        "delete" &&
                                                                        "hover:bg-red-50 hover:text-red-600",
                                                                )}
                                                                aria-label={`${label} ${schoolClass.name}`}
                                                                onClick={() =>
                                                                    onAction(
                                                                        type,
                                                                        schoolClass,
                                                                    )
                                                                }
                                                            >
                                                                <Icon />
                                                            </Button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            {label}
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ),
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
