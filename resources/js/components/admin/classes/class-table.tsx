import { Ellipsis, Pencil, Trash2, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { SchoolClass } from '@/types/school-class';

export type ClassAction = 'roster' | 'edit' | 'delete';

const COLUMNS = [
    'Nama Kelas',
    'Jenjang',
    'Tahun Ajaran',
    'Wali Kelas',
    'Jumlah Murid',
    'Aksi',
];

type Props = {
    classes: SchoolClass[];
    hasAnyClass: boolean;
    onAction: (type: ClassAction, schoolClass: SchoolClass) => void;
};

export function ClassTable({ classes, hasAnyClass, onAction }: Props) {
    return (
        <>
            {classes.length === 0 ? (
                <div className="px-5 py-16 text-center">
                    <p className="text-sm font-medium text-slate-700">
                        {hasAnyClass
                            ? 'Kelas tidak ditemukan'
                            : 'Belum ada kelas'}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                        {hasAnyClass
                            ? 'Ubah kata kunci atau filter pencarian.'
                            : 'Data kelas akan tampil di sini setelah tersedia.'}
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-y border-slate-200 bg-slate-50/70">
                            <tr>
                                {COLUMNS.map((column) => (
                                    <th
                                        key={column}
                                        scope="col"
                                        className={cn(
                                            'px-5 py-3.5 text-xs font-medium text-slate-500',
                                            column === 'Aksi' && 'text-right',
                                        )}
                                    >
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {classes.map((schoolClass) => (
                                <tr
                                    key={schoolClass.id}
                                    className="transition-colors hover:bg-slate-50/60"
                                >
                                    <th
                                        scope="row"
                                        className="px-5 py-4 text-sm font-semibold text-slate-800"
                                    >
                                        {schoolClass.name}
                                    </th>

                                    <td className="px-5 py-4 text-sm text-slate-600">
                                        Kelas {schoolClass.level}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-slate-500 tabular-nums">
                                        {schoolClass.academic_year}
                                    </td>

                                    <td className="px-5 py-4 text-sm">
                                        {schoolClass.homeroom_teacher ? (
                                            <span className="text-slate-600">
                                                {
                                                    schoolClass.homeroom_teacher
                                                        .name
                                                }
                                            </span>
                                        ) : (
                                            <span className="text-slate-400">
                                                Belum ditentukan
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-5 py-4 text-sm font-medium text-slate-700 tabular-nums">
                                        {schoolClass.students_count ?? '–'}
                                    </td>

                                    <td className="px-5 py-3">
                                        <div className="flex justify-end">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Aksi kelas ${schoolClass.name}`}
                                                        className="size-8 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                    >
                                                        <Ellipsis className="size-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>

                                                <DropdownMenuContent
                                                    align="end"
                                                    sideOffset={6}
                                                    className="w-44"
                                                >
                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            onAction(
                                                                'roster',
                                                                schoolClass,
                                                            )
                                                        }
                                                        className="gap-2.5 text-sm"
                                                    >
                                                        <Users className="size-4 text-slate-500" />
                                                        Daftar murid
                                                    </DropdownMenuItem>

                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            onAction(
                                                                'edit',
                                                                schoolClass,
                                                            )
                                                        }
                                                        className="gap-2.5 text-sm"
                                                    >
                                                        <Pencil className="size-4 text-slate-500" />
                                                        Ubah kelas
                                                    </DropdownMenuItem>

                                                    <DropdownMenuSeparator />

                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            onAction(
                                                                'delete',
                                                                schoolClass,
                                                            )
                                                        }
                                                        className="gap-2.5 text-sm text-rose-600 focus:bg-rose-50 focus:text-rose-600"
                                                    >
                                                        <Trash2 className="size-4" />
                                                        Hapus kelas
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
