import { AdminDialog } from "@/components/admin/admin-dialog";
import {
    ROLE_LABELS,
    getStatusLabel,
    getStatusTone,
} from "@/components/admin/users/user-utils";
import { cn } from "@/lib/utils";
import type { ManagedUser } from "@/types/managed-user";
import { IDENTITY_FIELDS } from "@/components/admin/users/identity-fields";

type Props = {
    user: ManagedUser;
    onClose: () => void;
};

export function UserDetailDialog({ user, onClose }: Props) {
    const details = [
        ["Nama", user.name],
        ["Peran", ROLE_LABELS[user.role]],
        ["Status", getStatusLabel(user.is_active)],
        ["Aktivasi", user.activated_at ?? "Belum diaktifkan"],
        ["ID Pengguna", user.user_code],
        ["Alamat Email", user.email],
        ...IDENTITY_FIELDS[user.role].map(({ key, label }) => [
            label,
            user.profile?.[key] || "Belum diisi",
        ]),
        ["Tanggal Dibuat", user.created_at],
    ];

    return (
        <AdminDialog
            title="Detail Pengguna"
            description="Informasi akun SiSekolah."
            onClose={onClose}
        >
            <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-muted/30 text-sm">
                {details.map(([label, value]) => (
                    <div
                        key={label}
                        className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                        <dt className="shrink-0 text-xs text-muted-foreground">
                            {label}
                        </dt>
                        <dd
                            className={cn(
                                "text-right font-semibold break-all",
                                label === "Status" &&
                                    cn(
                                        "rounded-full px-2.5 py-1 text-[11px]",
                                        getStatusTone(user.is_active),
                                    ),
                                label === "ID Pengguna" && "font-mono text-xs",
                            )}
                        >
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
        </AdminDialog>
    );
}
