import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, History, Inbox } from 'lucide-react';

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
        'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400',
    'Belum dipakai':
        'bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400',
    Kedaluwarsa: 'bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-400',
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
            eyebrow="Administrasi"
            icon={History}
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
                className={cn(
                    panel,
                    'overflow-hidden bg-card shadow-lg shadow-blue-900/5',
                )}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-3xl text-left text-sm">
                        <thead className="border-b border-border bg-blue-50/60 text-xs text-muted-foreground dark:bg-muted/40">
                            <tr>
                                {[
                                    'Nama',
                                    'ID Pengguna',
                                    'Dibuat',
                                    'Berlaku Sampai',
                                    'Status',
                                ].map((h) => (
                                    <th
                                        key={h}
                                        className="px-5 py-3.5 font-medium"
                                    >
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {codes.data.map((code) => (
                                <tr
                                    key={code.id}
                                    className="transition-colors hover:bg-blue-50/40 dark:hover:bg-muted/40"
                                >
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <span
                                                aria-hidden="true"
                                                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
                                            >
                                                {code.name
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>
                                            <span className="font-medium">
                                                {code.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className="rounded-md border border-border bg-muted/50 px-2 py-1 font-mono text-xs">
                                            {code.user_code}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground tabular-nums">
                                        {code.created_at}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap tabular-nums">
                                        {code.expires_at}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset',
                                                TONES[code.status],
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
                                        <div className="flex flex-col items-center gap-3 text-muted-foreground">
                                            <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                                                <Inbox className="size-6" />
                                            </span>
                                            <p className="font-medium text-foreground">
                                                Belum ada riwayat.
                                            </p>
                                            <p className="text-xs">
                                                Kartu aktivasi muncul di sini
                                                setelah akun dibuat.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Tampilkan</span>
                        <Select
                            value={String(codes.per_page)}
                            onValueChange={handlePerPageChange}
                        >
                            <SelectTrigger
                                aria-label="Jumlah data per halaman"
                                className="w-20"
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
                        <span>data</span>
                    </div>

                    <div className="flex gap-2">
                        {[
                            ['Sebelumnya', codes.prev_page_url],
                            ['Berikutnya', codes.next_page_url],
                        ].map(([label, url]) => {
                            const content = (
                                <>
                                    {label === 'Sebelumnya' && <ChevronLeft />}
                                    {label}
                                    {label === 'Berikutnya' && <ChevronRight />}
                                </>
                            );

                            return url ? (
                                <Button
                                    key={label}
                                    variant="outline"
                                    size="sm"
                                    asChild
                                >
                                    <Link href={url} preserveScroll>
                                        {content}
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    key={label}
                                    variant="outline"
                                    size="sm"
                                    disabled
                                >
                                    {content}
                                </Button>
                            );
                        })}
                    </div>
                </div>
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
