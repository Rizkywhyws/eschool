
import {
    ChevronLeft,
    ChevronRight,
    Ellipsis,
    Eye,
    Pencil,
    Power,
    Trash2,
} from 'lucide-react';

import {
    ROLE_LABELS,
    ROLE_TONES,
    getInitials,
    getStatusLabel,
    getStatusTone,
} from '@/components/admin/users/user-utils';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { ManagedUser, PaginatedUsers } from '@/types/managed-user';

export type UserAction = 'detail' | 'edit' | 'status' | 'delete';

const COLUMNS = [
    'Pengguna',
    'ID Pengguna',
    'Email',
    'Peran',
    'Status',
    'Aksi',
];

const STATUS_PILL =
    'inline-flex rounded-md px-2 py-1 text-[11px] font-medium';

type Props = {
    users: PaginatedUsers;
    onAction: (type: UserAction, user: ManagedUser) => void;
    onPageChange: (page: number) => void;
};

export function UserTable({ users, onAction, onPageChange }: Props) {
    const currentPage = users.current_page;
    const lastPage = Math.max(users.last_page, 1);

    const pageStart = Math.max(
        1,
        Math.min(currentPage - 2, lastPage - 4),
    );

    const visiblePages = Array.from(
        { length: Math.min(lastPage, 5) },
        (_, index) => pageStart + index,
    );

    const lastVisiblePage = pageStart + visiblePages.length - 1;
    const showLeadingEllipsis = pageStart > 2;
    const showTrailingEllipsis = lastVisiblePage < lastPage - 1;

    return (
        <>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[56rem] text-left text-sm">
                    <thead className="border-y border-slate-200 bg-slate-50/70">
                        <tr>
                            {COLUMNS.map((column) => (
                                <th
                                    key={column}
                                    scope="col"
                                    className={cn(
                                        'px-5 py-3.5 text-xs font-semibold text-slate-500',
                                        column === 'Aksi' && 'text-right',
                                    )}
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {users.data.map((user) => (
                            <tr
                                key={user.id}
                                className="transition-colors hover:bg-slate-50/60"
                            >
                                <td className="px-5 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={cn(
                                                'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                                                ROLE_TONES[user.role],
                                            )}
                                        >
                                            {getInitials(user.name)}
                                        </span>

                                        <span className="font-semibold text-slate-800">
                                            {user.name}
                                        </span>
                                    </div>
                                </td>

                                <td className="px-5 py-4 font-mono text-[13px] text-slate-500">
                                    {user.user_code}
                                </td>

                                <td className="px-5 py-4 text-slate-600">
                                    {user.email}
                                </td>

                                <td className="px-5 py-4 text-slate-700">
                                    {ROLE_LABELS[user.role]}
                                </td>

                                <td className="px-5 py-4">
                                    <span
                                        className={cn(
                                            STATUS_PILL,
                                            getStatusTone(user.is_active),
                                        )}
                                    >
                                        {getStatusLabel(user.is_active)}
                                    </span>
                                </td>

                                <td className="px-5 py-3">
                                    <div className="flex justify-end">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Aksi pengguna ${user.name}`}
                                                    className="size-8 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                >
                                                    <Ellipsis className="size-4" />
                                                </Button>
                                            </DropdownMenuTrigger>

                                            <DropdownMenuContent
                                                align="end"
                                                sideOffset={6}
                                                className="w-48"
                                            >
                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onAction('detail', user)
                                                    }
                                                    className="gap-2.5"
                                                >
                                                    <Eye className="size-4 text-slate-500" />
                                                    Lihat detail
                                                </DropdownMenuItem>

                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onAction('edit', user)
                                                    }
                                                    className="gap-2.5"
                                                >
                                                    <Pencil className="size-4 text-slate-500" />
                                                    Ubah pengguna
                                                </DropdownMenuItem>

                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onAction('status', user)
                                                    }
                                                    className={cn(
                                                        'gap-2.5',
                                                        user.is_active
                                                            ? 'text-amber-700 focus:bg-amber-50 focus:text-amber-700'
                                                            : 'text-emerald-700 focus:bg-emerald-50 focus:text-emerald-700',
                                                    )}
                                                >
                                                    <Power className="size-4" />
                                                    {user.is_active
                                                        ? 'Nonaktifkan akun'
                                                        : 'Aktifkan akun'}
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />

                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        onAction('delete', user)
                                                    }
                                                    className="gap-2.5 text-rose-600 focus:bg-rose-50 focus:text-rose-600"
                                                >
                                                    <Trash2 className="size-4" />
                                                    Hapus pengguna
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {users.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={COLUMNS.length}
                                    className="px-5 py-16 text-center"
                                >
                                    <p className="text-sm font-medium text-slate-700">
                                        Pengguna tidak ditemukan
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Coba ubah kata kunci atau filter
                                        pencarian.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500 tabular-nums">
                    {users.total > 0 ? (
                        <>
                            Menampilkan{' '}
                            <span className="font-medium text-slate-700">
                                {users.from}–{users.to}
                            </span>{' '}
                            dari{' '}
                            <span className="font-medium text-slate-700">
                                {users.total}
                            </span>{' '}
                            pengguna
                        </>
                    ) : (
                        'Belum ada data pengguna'
                    )}
                </p>

                <nav
                    aria-label="Navigasi halaman pengguna"
                    className="flex flex-wrap items-center gap-1"
                >
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-md text-slate-500"
                        aria-label="Halaman sebelumnya"
                        disabled={currentPage <= 1}
                        onClick={() => onPageChange(currentPage - 1)}
                    >
                        <ChevronLeft className="size-4" />
                    </Button>

                    {pageStart > 1 && (
                        <>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8 rounded-md text-xs tabular-nums"
                                onClick={() => onPageChange(1)}
                            >
                                1
                            </Button>

                            {showLeadingEllipsis && (
                                <span className="px-1 text-xs text-slate-400">
                                    …
                                </span>
                            )}
                        </>
                    )}

                    {visiblePages.map((page) => (
                        <Button
                            key={page}
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Halaman ${page}`}
                            aria-current={
                                page === currentPage ? 'page' : undefined
                            }
                            className={
                                page === currentPage
                                    ? 'size-8 rounded-md bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 hover:text-white'
                                    : 'size-8 rounded-md text-xs text-slate-600 tabular-nums hover:bg-slate-100'
                            }
                            onClick={() => onPageChange(page)}
                        >
                            {page}
                        </Button>
                    ))}

                    {showTrailingEllipsis && (
                        <span className="px-1 text-xs text-slate-400">
                            …
                        </span>
                    )}

                    {lastVisiblePage < lastPage && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 rounded-md text-xs tabular-nums"
                            onClick={() => onPageChange(lastPage)}
                        >
                            {lastPage}
                        </Button>
                    )}

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-md text-slate-500"
                        aria-label="Halaman berikutnya"
                        disabled={currentPage >= lastPage}
                        onClick={() => onPageChange(currentPage + 1)}
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </nav>
            </div>
        </>
    );
}
