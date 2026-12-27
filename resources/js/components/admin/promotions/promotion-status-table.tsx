
import { useEffect, useMemo, useState } from 'react';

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
    type PromotionStudentView,
} from '@/types/promotion';

type Props = {
    students: PromotionStudentView[];
};

const FIELD =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

function getStatusDisplay(status: PromotionStudentView['status']) {
    if (status === 'processed') {
        return {
            label: 'Sudah Diproses',
            className: 'text-emerald-700',
        };
    }

    if (status === 'excluded') {
        return {
            label: 'Dikecualikan',
            className: 'text-slate-500',
        };
    }

    return {
        label: 'Belum Diproses',
        className: 'text-amber-700',
    };
}

export function PromotionStatusTable({ students }: Props) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);

    const filteredStudents = useMemo(() => {
        const keyword = search.trim().toLocaleLowerCase('id-ID');

        return students.filter((student) => {
            const matchesSearch =
                !keyword ||
                student.name.toLocaleLowerCase('id-ID').includes(keyword) ||
                student.nis.toLocaleLowerCase('id-ID').includes(keyword);

            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'processed' &&
                    student.status === 'processed') ||
                (statusFilter === 'excluded' &&
                    student.status === 'excluded') ||
                (statusFilter === 'pending' &&
                    student.status !== 'processed' &&
                    student.status !== 'excluded');

            return matchesSearch && matchesStatus;
        });
    }, [students, search, statusFilter]);

    const pageCount = Math.max(
        1,
        Math.ceil(filteredStudents.length / pageSize),
    );

    const currentPageStudents = useMemo(() => {
        const start = (page - 1) * pageSize;

        return filteredStudents.slice(start, start + pageSize);
    }, [filteredStudents, page, pageSize]);

    useEffect(() => {
        setPage(1);
    }, [search, statusFilter, pageSize]);

    useEffect(() => {
        setPage((current) => Math.min(current, pageCount));
    }, [pageCount]);

    const firstItem =
        filteredStudents.length === 0
            ? 0
            : (page - 1) * pageSize + 1;

    const lastItem = Math.min(
        page * pageSize,
        filteredStudents.length,
    );

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                <div className="space-y-1">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Status Kenaikan Kelas
                    </h2>

                    <p className="text-xs text-slate-500">
                        Pantau keputusan dan status pemrosesan setiap murid.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:w-[480px]">
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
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
                            aria-label="Filter status pemrosesan"
                        >
                            <SelectValue placeholder="Semua status" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="all">
                                Semua Status
                            </SelectItem>
                            <SelectItem value="pending">
                                Belum Diproses
                            </SelectItem>
                            <SelectItem value="processed">
                                Sudah Diproses
                            </SelectItem>
                            <SelectItem value="excluded">
                                Dikecualikan
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                    <colgroup>
                        <col className="w-[30%]" />
                        <col className="w-[25%]" />
                        <col className="w-[25%]" />
                        <col className="w-[20%]" />
                    </colgroup>

                    <thead className="bg-slate-50/70">
                        <tr className="border-y border-slate-100">
                            <th className="px-5 py-3 text-xs font-medium text-slate-500">
                                Murid
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Keputusan
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Rombel Hasil
                            </th>

                            <th className="px-4 py-3 text-xs font-medium text-slate-500">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {currentPageStudents.length > 0 ? (
                            currentPageStudents.map((student) => {
                                const status = getStatusDisplay(
                                    student.status,
                                );

                                return (
                                    <tr key={student.id}>
                                        <td className="px-5 py-3.5">
                                            <p className="text-sm font-medium text-slate-800">
                                                {student.name}
                                            </p>

                                            <p className="mt-0.5 text-xs text-slate-500">
                                                NIS {student.nis}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3.5 text-sm text-slate-600">
                                            {student.action
                                                ? PROMOTION_ACTION_LABELS[
                                                      student.action
                                                  ]
                                                : 'Belum Ditentukan'}
                                        </td>

                                        <td className="px-4 py-3.5 text-sm text-slate-600">
                                            {student.targetClass || '—'}
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <span
                                                className={`whitespace-nowrap text-xs font-medium ${status.className}`}
                                            >
                                                {status.label}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan={4}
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

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            setPage((current) => Math.max(1, current - 1))
                        }
                        disabled={page <= 1}
                        className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Sebelumnya
                    </button>

                    <span className="text-xs tabular-nums text-slate-500">
                        {page} / {pageCount}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setPage((current) =>
                                Math.min(pageCount, current + 1),
                            )
                        }
                        disabled={page >= pageCount}
                        className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Berikutnya
                    </button>
                </div>
            </div>
        </section>
    );
}
