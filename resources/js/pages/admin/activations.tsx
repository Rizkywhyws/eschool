
import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { AdminPage } from '@/components/admin/admin-page';
import { panel } from '@/components/admin/panel';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

const PER_PAGE_OPTIONS = [10, 20, 30];

const TONES: Record<string, string> = {
    'Sudah dipakai':
        'border-emerald-100 bg-emerald-50 text-emerald-700',
    'Belum dipakai':
        'border-amber-100 bg-amber-50 text-amber-700',
    Kedaluwarsa:
        'border-red-100 bg-red-50 text-red-700',
};

type Props = {
    codes: {
        data: {
            id: number;
            name: string;
            user_code: string;
            created_at: string;
            expires_at: string;
            status: string;
        }[];
        per_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
};

export default function AdminActivations({ codes }: Props) {
    function handlePerPageChange(value: string) {
        router.get(
            '/admin/activations',
            { per_page: value },
            { preserveScroll: true },
        );
    }

    return (
        <AdminPage
            title="Riwayat Aktivasi"
            description="Status kartu aktivasi yang pernah diterbitkan."
            headerVariant="plain"
            actions={
                <Button variant="outline" asChild>
                    <Link href="/admin/users">
                        <ChevronLeft />
                        Kembali
                    </Link>
                </Button>
            }
        >
            <section
                aria-label="Daftar riwayat aktivasi"
                className={cn(
                    panel,
                    'overflow-hidden border-slate-200 bg-white shadow-none',
                )}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50/70">
                            <tr>
                                {[
                                    'Nama',
                                    'ID Pengguna',
                                    'Dibuat',
                                    'Berlaku Sampai',
                                    'Status',
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        scope="col"
                                        className="px-5 py-3.5 text-xs font-semibold text-slate-500"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {codes.data.map((code) => (
                                <tr
                                    key={code.id}
                                    className="transition-colors hover:bg-slate-50/60"
                                >
                                    <td className="px-5 py-4">
                                        <span className="font-medium text-slate-800">
                                            {code.name}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-600">
                                            {code.user_code}
                                        </span>
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4 text-slate-500 tabular-nums">
                                        {code.created_at}
                                    </td>

                                    <td className="whitespace-nowrap px-5 py-4 text-slate-600 tabular-nums">
                                        {code.expires_at}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap',
                                                TONES[code.status] ??
                                                    'border-slate-200 bg-slate-50 text-slate-600',
                                            )}
                                        >
                                            <span className="size-1.5 rounded-full bg-current" />
                                            {code.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}

                            {codes.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-16 text-center"
                                    >
                                        <p className="text-sm font-medium text-slate-700">
                                            Belum ada riwayat aktivasi.
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Kartu aktivasi yang diterbitkan akan
                                            ditampilkan di sini.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/40 px-5 py-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>Tampilkan</span>

                        <Select
                            value={String(codes.per_page)}
                            onValueChange={handlePerPageChange}
                        >
                            <SelectTrigger
                                aria-label="Jumlah data per halaman"
                                className="h-9 w-[76px] border-slate-200 bg-white text-xs"
                            >
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                {PER_PAGE_OPTIONS.map((option) => (
                                    <SelectItem
                                        key={option}
                                        value={String(option)}
                                    >
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <span>data per halaman</span>
                    </div>

                    <div className="flex items-center gap-2">
                        {codes.prev_page_url ? (
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                            >
                                <Link
                                    href={codes.prev_page_url}
                                    preserveScroll
                                >
                                    <ChevronLeft />
                                    Sebelumnya
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                disabled
                            >
                                <ChevronLeft />
                                Sebelumnya
                            </Button>
                        )}

                        {codes.next_page_url ? (
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                            >
                                <Link
                                    href={codes.next_page_url}
                                    preserveScroll
                                >
                                    Berikutnya
                                    <ChevronRight />
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                disabled
                            >
                                Berikutnya
                                <ChevronRight />
                            </Button>
                        )}
                    </div>
                </footer>
            </section>
        </AdminPage>
    );
}

AdminActivations.layout = {
    breadcrumbs: [
        { title: 'Manajemen Pengguna', href: '/admin/users' },
        { title: 'Riwayat Aktivasi', href: '/admin/activations' },
    ],
};
