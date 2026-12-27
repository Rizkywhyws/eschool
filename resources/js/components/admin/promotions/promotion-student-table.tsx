import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import {
    PROMOTION_ACTION_LABELS,
    type PromotionAction,
    type PromotionStudentView,
} from '@/types/promotion';

type Props = {
    students: PromotionStudentView[];
    targetClasses: string[];
    search: string;
    disabled?: boolean;
    onSearchChange: (value: string) => void;
    onActionChange: (studentId: number, action: PromotionAction | null) => void;
    onTargetClassChange: (studentId: number, value: string) => void;
    onBulkChange: (
        studentIds: number[],
        action: PromotionAction,
        targetClass: string,
    ) => void;
};

const EMPTY_VALUE = '__none__';
const UNASSIGNED_VALUE = '__unassigned__';

const FIELD =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

const ACTION_OPTIONS = Object.entries(PROMOTION_ACTION_LABELS) as [
    PromotionAction,
    string,
][];

const STATUS_STYLES: Record<
    PromotionStudentView['status'],
    { label: string; className: string }
> = {
    unassigned: {
        label: 'Belum Diisi',
        className: 'text-slate-500',
    },
    incomplete: {
        label: 'Perlu Dilengkapi',
        className: 'text-amber-700',
    },
    ready: {
        label: 'Siap Diproses',
        className: 'text-blue-700',
    },
    excluded: {
        label: 'Dikecualikan',
        className: 'text-slate-500',
    },
    processed: {
        label: 'Sudah Diproses',
        className: 'text-emerald-700',
    },
};

function requiresTargetClass(action: PromotionAction) {
    return action === 'promote' || action === 'repeat' || action === 'transfer';
}

function StatusLabel({ status }: { status: PromotionStudentView['status'] }) {
    const config = STATUS_STYLES[status];

    return (
        <span
            className={`text-xs font-medium whitespace-nowrap ${config.className}`}
        >
            {config.label}
        </span>
    );
}

export function PromotionStudentTable({
    students,
    targetClasses,
    search,
    disabled = false,
    onSearchChange,
    onActionChange,
    onTargetClassChange,
    onBulkChange,
}: Props) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [actionFilter, setActionFilter] = useState('all');
    const [pageSize, setPageSize] = useState(25);
    const [page, setPage] = useState(1);

    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

    const [bulkAction, setBulkAction] = useState<PromotionAction | ''>('');

    const [bulkTargetClass, setBulkTargetClass] = useState('');

    const filteredStudents = useMemo(() => {
        const keyword = search.trim().toLocaleLowerCase('id-ID');

        return students.filter((student) => {
            const matchesSearch =
                !keyword ||
                student.name.toLocaleLowerCase('id-ID').includes(keyword) ||
                student.nis.toLocaleLowerCase('id-ID').includes(keyword);

            const matchesStatus =
                statusFilter === 'all' || student.status === statusFilter;

            const matchesAction =
                actionFilter === 'all' ||
                (actionFilter === UNASSIGNED_VALUE
                    ? student.action === null
                    : student.action === actionFilter);

            return matchesSearch && matchesStatus && matchesAction;
        });
    }, [students, search, statusFilter, actionFilter]);

    const pageCount = Math.max(
        1,
        Math.ceil(filteredStudents.length / pageSize),
    );

    const currentPageStudents = useMemo(() => {
        const start = (page - 1) * pageSize;

        return filteredStudents.slice(start, start + pageSize);
    }, [filteredStudents, page, pageSize]);

    const selectablePageStudents = currentPageStudents.filter(
        (student) => !disabled && student.status !== 'processed',
    );

    const selectedStudents = students.filter(
        (student) =>
            selectedIds.has(student.id) && student.status !== 'processed',
    );

    const allPageSelected =
        selectablePageStudents.length > 0 &&
        selectablePageStudents.every((student) => selectedIds.has(student.id));

    const somePageSelected = selectablePageStudents.some((student) =>
        selectedIds.has(student.id),
    );

    const firstItem =
        filteredStudents.length === 0 ? 0 : (page - 1) * pageSize + 1;

    const lastItem = Math.min(page * pageSize, filteredStudents.length);

    const needsBulkTarget =
        bulkAction !== '' && requiresTargetClass(bulkAction);

    const canApplyBulk =
        selectedStudents.length > 0 &&
        bulkAction !== '' &&
        (!needsBulkTarget || bulkTargetClass !== '');

    useEffect(() => {
        setPage(1);
        setSelectedIds(new Set());
    }, [search, statusFilter, actionFilter, pageSize]);

    useEffect(() => {
        setPage((current) => Math.min(current, pageCount));
    }, [pageCount]);

    useEffect(() => {
        const availableIds = new Set(
            students
                .filter((student) => student.status !== 'processed')
                .map((student) => student.id),
        );

        setSelectedIds((current) => {
            const next = new Set(
                [...current].filter((id) => availableIds.has(id)),
            );

            return next.size === current.size ? current : next;
        });
    }, [students]);

    function toggleStudent(studentId: number, checked: boolean) {
        setSelectedIds((current) => {
            const next = new Set(current);

            if (checked) {
                next.add(studentId);
            } else {
                next.delete(studentId);
            }

            return next;
        });
    }

    function toggleCurrentPage() {
        setSelectedIds((current) => {
            const next = new Set(current);

            if (allPageSelected) {
                selectablePageStudents.forEach((student) => {
                    next.delete(student.id);
                });
            } else {
                selectablePageStudents.forEach((student) => {
                    next.add(student.id);
                });
            }

            return next;
        });
    }

    function applyBulkAction() {
        if (!bulkAction || !canApplyBulk || disabled) {
            return;
        }

        onBulkChange(
            selectedStudents.map((student) => student.id),
            bulkAction,
            needsBulkTarget ? bulkTargetClass : '',
        );

        setSelectedIds(new Set());
        setBulkAction('');
        setBulkTargetClass('');
    }

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="space-y-4 p-5 md:p-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="space-y-1">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Pemetaan Murid
                        </h2>

                        <p className="text-xs text-slate-500">
                            Tentukan keputusan dan rombel tujuan setiap murid.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:w-[680px]">
                        <Input
                            value={search}
                            onChange={(event) =>
                                onSearchChange(event.target.value)
                            }
                            placeholder="Cari nama atau NIS..."
                            className={FIELD}
                            aria-label="Cari nama atau NIS murid"
                        />

                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger
                                className={FIELD}
                                aria-label="Filter status murid"
                            >
                                <SelectValue placeholder="Semua status" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Status
                                </SelectItem>
                                <SelectItem value="unassigned">
                                    Belum Diisi
                                </SelectItem>
                                <SelectItem value="incomplete">
                                    Perlu Dilengkapi
                                </SelectItem>
                                <SelectItem value="ready">
                                    Siap Diproses
                                </SelectItem>
                                <SelectItem value="excluded">
                                    Dikecualikan
                                </SelectItem>
                                <SelectItem value="processed">
                                    Sudah Diproses
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={actionFilter}
                            onValueChange={setActionFilter}
                        >
                            <SelectTrigger
                                className={FIELD}
                                aria-label="Filter tindakan murid"
                            >
                                <SelectValue placeholder="Semua tindakan" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
                                    Semua Tindakan
                                </SelectItem>

                                <SelectItem value={UNASSIGNED_VALUE}>
                                    Belum Ditentukan
                                </SelectItem>

                                {ACTION_OPTIONS.map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {selectedStudents.length > 0 && (
                    <div className="flex flex-col gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium text-slate-800">
                                {selectedStudents.length} murid dipilih
                            </p>

                            <p className="text-xs text-slate-500">
                                Tindakan akan diterapkan pada seluruh murid yang
                                dipilih.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <Select
                                value={bulkAction}
                                onValueChange={(value) => {
                                    setBulkAction(value as PromotionAction);
                                    setBulkTargetClass('');
                                }}
                                disabled={disabled}
                            >
                                <SelectTrigger
                                    className={`${FIELD} sm:w-[180px]`}
                                >
                                    <SelectValue placeholder="Pilih tindakan" />
                                </SelectTrigger>

                                <SelectContent>
                                    {ACTION_OPTIONS.map(([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {needsBulkTarget && (
                                <Select
                                    value={bulkTargetClass || EMPTY_VALUE}
                                    onValueChange={(value) =>
                                        setBulkTargetClass(
                                            value === EMPTY_VALUE ? '' : value,
                                        )
                                    }
                                    disabled={disabled}
                                >
                                    <SelectTrigger
                                        className={`${FIELD} sm:w-[180px]`}
                                    >
                                        <SelectValue placeholder="Pilih rombel tujuan" />
                                    </SelectTrigger>

                                    <SelectContent>
                                        <SelectItem value={EMPTY_VALUE}>
                                            Pilih Rombel
                                        </SelectItem>

                                        {targetClasses.map((className) => (
                                            <SelectItem
                                                key={className}
                                                value={className}
                                            >
                                                {className}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}

                            <Button
                                type="button"
                                size="sm"
                                onClick={applyBulkAction}
                                disabled={!canApplyBulk || disabled}
                            >
                                Terapkan
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] border-collapse text-left">
                    <colgroup>
                        <col className="w-12" />
                        <col className="w-[28%]" />
                        <col className="w-[23%]" />
                        <col className="w-[23%]" />
                        <col className="w-[18%]" />
                    </colgroup>

                    <thead className="bg-slate-50/70">
                        <tr className="border-y border-slate-100">
                            <th className="px-5 py-3">
                                <Checkbox
                                    checked={
                                        allPageSelected
                                            ? true
                                            : somePageSelected
                                              ? 'indeterminate'
                                              : false
                                    }
                                    onCheckedChange={toggleCurrentPage}
                                    disabled={
                                        disabled ||
                                        selectablePageStudents.length === 0
                                    }
                                    aria-label="Pilih semua murid pada halaman ini"
                                />
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Murid
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Tindakan
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Rombel Tujuan
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {currentPageStudents.length > 0 ? (
                            currentPageStudents.map((student) => {
                                const rowDisabled =
                                    disabled || student.status === 'processed';

                                const needsTarget =
                                    student.action !== null &&
                                    requiresTargetClass(student.action);

                                return (
                                    <tr key={student.id}>
                                        <td className="px-5 py-3.5 align-middle">
                                            <Checkbox
                                                checked={selectedIds.has(
                                                    student.id,
                                                )}
                                                onCheckedChange={(checked) =>
                                                    toggleStudent(
                                                        student.id,
                                                        checked === true,
                                                    )
                                                }
                                                disabled={rowDisabled}
                                                aria-label={`Pilih ${student.name}`}
                                            />
                                        </td>

                                        <td className="px-4 py-3.5 align-middle">
                                            <p className="text-sm font-medium text-slate-800">
                                                {student.name}
                                            </p>

                                            <p className="mt-0.5 text-xs text-slate-500">
                                                NIS {student.nis}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3.5 align-middle">
                                            <Select
                                                value={
                                                    student.action ??
                                                    EMPTY_VALUE
                                                }
                                                onValueChange={(value) =>
                                                    onActionChange(
                                                        student.id,
                                                        value === EMPTY_VALUE
                                                            ? null
                                                            : (value as PromotionAction),
                                                    )
                                                }
                                                disabled={rowDisabled}
                                            >
                                                <SelectTrigger
                                                    className={FIELD}
                                                >
                                                    <SelectValue placeholder="Pilih tindakan" />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    <SelectItem
                                                        value={EMPTY_VALUE}
                                                    >
                                                        Pilih Tindakan
                                                    </SelectItem>

                                                    {ACTION_OPTIONS.map(
                                                        ([value, label]) => (
                                                            <SelectItem
                                                                key={value}
                                                                value={value}
                                                            >
                                                                {label}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </td>

                                        <td className="px-4 py-3.5 align-middle">
                                            {needsTarget ? (
                                                <Select
                                                    value={
                                                        student.targetClass ||
                                                        EMPTY_VALUE
                                                    }
                                                    onValueChange={(value) =>
                                                        onTargetClassChange(
                                                            student.id,
                                                            value ===
                                                                EMPTY_VALUE
                                                                ? ''
                                                                : value,
                                                        )
                                                    }
                                                    disabled={rowDisabled}
                                                >
                                                    <SelectTrigger
                                                        className={FIELD}
                                                    >
                                                        <SelectValue placeholder="Pilih rombel" />
                                                    </SelectTrigger>

                                                    <SelectContent>
                                                        <SelectItem
                                                            value={EMPTY_VALUE}
                                                        >
                                                            Pilih Rombel
                                                        </SelectItem>

                                                        {targetClasses.map(
                                                            (className) => (
                                                                <SelectItem
                                                                    key={
                                                                        className
                                                                    }
                                                                    value={
                                                                        className
                                                                    }
                                                                >
                                                                    {className}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            ) : (
                                                <span className="text-xs text-slate-400">
                                                    {student.action ===
                                                        'graduate' ||
                                                    student.action === 'exclude'
                                                        ? 'Tidak diperlukan'
                                                        : '—'}
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5 align-middle">
                                            <StatusLabel
                                                status={student.status}
                                            />
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-12 text-center text-sm text-slate-500"
                                >
                                    Tidak ada murid yang sesuai dengan pencarian
                                    atau filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                    <p className="text-xs text-slate-500">
                        Menampilkan {firstItem}–{lastItem} dari{' '}
                        {filteredStudents.length} murid
                    </p>

                    <Select
                        value={String(pageSize)}
                        onValueChange={(value) => setPageSize(Number(value))}
                    >
                        <SelectTrigger className="h-8 w-[105px] rounded-lg border-slate-200 bg-white text-xs shadow-none">
                            <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                            {PAGE_SIZE_OPTIONS.map((size) => (
                                <SelectItem key={size} value={String(size)}>
                                    {size} baris
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() =>
                            setPage((current) => Math.max(1, current - 1))
                        }
                        disabled={page <= 1}
                        aria-label="Halaman sebelumnya"
                    >
                        ‹
                    </Button>

                    <span className="min-w-24 text-center text-xs text-slate-600 tabular-nums">
                        Halaman {page} dari {pageCount}
                    </span>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={() =>
                            setPage((current) =>
                                Math.min(pageCount, current + 1),
                            )
                        }
                        disabled={page >= pageCount}
                        aria-label="Halaman berikutnya"
                    >
                        ›
                    </Button>
                </div>
            </div>
        </section>
    );
}
