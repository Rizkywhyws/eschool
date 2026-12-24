import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Power,
    Trash2,
    Users,
} from "lucide-react";
import { panel } from "@/components/admin/panel";
import {
    ROLE_LABELS,
    ROLE_TONES,
    getInitials,
    getStatusLabel,
    getStatusTone,
} from "@/components/admin/users/user-utils";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ManagedUser, PaginatedUsers } from "@/types/managed-user";

export type UserAction = "detail" | "edit" | "status" | "delete";

const COLUMNS = ["Pengguna", "ID Pengguna", "Email", "Peran", "Status", "Aksi"];
const PILL = "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold";

type Props = {
    users: PaginatedUsers;
    onAction: (type: UserAction, user: ManagedUser) => void;
    onPageChange: (page: number) => void;
};

export function UserTable({ users, onAction, onPageChange }: Props) {
    return (
        <section className={cn(panel, "overflow-hidden")}>
            <header className="flex items-center gap-3 p-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                    <Users className="size-5" />
                </span>
                <div>
                    <h2 className="text-base font-bold tracking-tight">
                        Daftar Pengguna
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Kelola informasi dan hak akses setiap akun.
                    </p>
                </div>
            </header>

            <div className="overflow-x-auto border-t border-border/70">
                <table className="w-full min-w-[56rem] text-left text-sm">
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
                        {users.data.map((user) => (
                            <tr
                                key={user.id}
                                className="transition-colors hover:bg-blue-50/40 dark:hover:bg-muted/40"
                            >
                                <td className="px-5 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={cn(
                                                "flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                                                ROLE_TONES[user.role],
                                            )}
                                        >
                                            {getInitials(user.name)}
                                        </span>
                                        <span className="font-semibold">
                                            {user.name}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 font-mono text-xs">
                                    {user.user_code}
                                </td>
                                <td className="px-5 py-3.5 text-muted-foreground">
                                    {user.email}
                                </td>
                                <td className="px-5 py-3.5">
                                    <span
                                        className={cn(
                                            PILL,
                                            ROLE_TONES[user.role],
                                        )}
                                    >
                                        {ROLE_LABELS[user.role]}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <span
                                        className={cn(
                                            PILL,
                                            getStatusTone(user.is_active),
                                        )}
                                    >
                                        {getStatusLabel(user.is_active)}
                                    </span>
                                </td>
                                <td className="px-5 py-2.5">
                                    <div className="flex justify-end gap-1">
                                        {(
                                            [
                                                ["detail", "Lihat detail", Eye],
                                                ["edit", "Ubah", Pencil],
                                                [
                                                    "status",
                                                    user.is_active
                                                        ? "Nonaktifkan"
                                                        : "Aktifkan",
                                                    Power,
                                                ],
                                                ["delete", "Hapus", Trash2],
                                            ] as const
                                        ).map(([type, label, Icon]) => (
                                            <Button
                                                key={type}
                                                variant="ghost"
                                                size="icon"
                                                title={label}
                                                aria-label={`${label} ${user.name}`}
                                                className={cn(
                                                    "rounded-lg text-muted-foreground hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-muted",
                                                    type === "delete" &&
                                                        "hover:bg-red-50 hover:text-red-600",
                                                )}
                                                onClick={() =>
                                                    onAction(type, user)
                                                }
                                            >
                                                <Icon />
                                            </Button>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {users.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={COLUMNS.length}
                                    className="px-5 py-14 text-center"
                                >
                                    <p className="font-semibold">
                                        Pengguna tidak ditemukan
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Coba ubah kata kunci atau filter
                                        pencarian.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-xs text-muted-foreground">
                <p className="tabular-nums">
                    Menampilkan {users.from ?? 0}–{users.to ?? 0} dari{" "}
                    {users.total} pengguna
                </p>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-lg"
                        aria-label="Halaman sebelumnya"
                        disabled={users.current_page <= 1}
                        onClick={() => onPageChange(users.current_page - 1)}
                    >
                        <ChevronLeft />
                    </Button>
                    <span className="tabular-nums">
                        {users.current_page} / {users.last_page}
                    </span>
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-lg"
                        aria-label="Halaman berikutnya"
                        disabled={users.current_page >= users.last_page}
                        onClick={() => onPageChange(users.current_page + 1)}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            </div>
        </section>
    );
}
