import { AdminDialog } from '@/components/admin/admin-dialog';
import {
    ROLE_LABELS,
    getStatusLabel,
    getStatusTone,
} from '@/components/admin/users/user-utils';
import { IDENTITY_FIELDS } from '@/components/admin/users/identity-fields';
import { cn } from '@/lib/utils';
import type { ManagedUser } from '@/types/managed-user';

type Props = {
    user: ManagedUser;
    onClose: () => void;
};

type DetailItem = {
    label: string;
    value: string;
    type?: 'status' | 'code';
};

export function UserDetailDialog({ user, onClose }: Props) {
    const sections: {
        title: string;
        details: DetailItem[];
    }[] = [
        {
            title: 'Akun & Akses',
            details: [
                { label: 'Nama', value: user.name },
                { label: 'Peran', value: ROLE_LABELS[user.role] },
                {
                    label: 'Status',
                    value: getStatusLabel(user.is_active),
                    type: 'status',
                },
                {
                    label: 'ID Pengguna',
                    value: user.user_code,
                    type: 'code',
                },
                { label: 'Alamat Email', value: user.email },
                {
                    label: 'Aktivasi',
                    value: user.activated_at ?? 'Belum diaktifkan',
                },
            ],
        },
        {
            title: 'Informasi Identitas',
            details: IDENTITY_FIELDS[user.role].map(({ key, label }) => ({
                label,
                value: String(user.profile?.[key] || 'Belum diisi'),
            })),
        },
        {
            title: 'Informasi Sistem',
            details: [
                {
                    label: 'Tanggal Dibuat',
                    value: user.created_at,
                },
            ],
        },
    ];

    const visibleSections = sections.filter(
        (section) => section.details.length > 0,
    );

    return (
        <AdminDialog
            title="Detail Pengguna"
            description="Informasi akun SiSekolah."
            onClose={onClose}
        >
            <div className="max-h-[60vh] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white">
                {visibleSections.map((section, index) => (
                    <section
                        key={section.title}
                        className={cn(
                            'px-4 py-3.5 sm:px-5',
                            index > 0 && 'border-t border-slate-100',
                        )}
                    >
                        <h3 className="mb-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            {section.title}
                        </h3>

                        <dl className="divide-y divide-slate-100">
                            {section.details.map((detail) => (
                                <div
                                    key={detail.label}
                                    className="flex items-start justify-between gap-4 py-3 first:pt-2 last:pb-2"
                                >
                                    <dt className="shrink-0 pt-0.5 text-xs font-medium text-slate-500">
                                        {detail.label}
                                    </dt>

                                    <dd
                                        className={cn(
                                            'min-w-0 text-right text-sm font-medium break-words text-slate-800',
                                            detail.type === 'code' &&
                                                'font-mono text-xs tracking-tight text-slate-600',
                                        )}
                                    >
                                        {detail.type === 'status' ? (
                                            <span
                                                className={cn(
                                                    'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] leading-none font-semibold',
                                                    getStatusTone(
                                                        user.is_active,
                                                    ),
                                                )}
                                            >
                                                {detail.value}
                                            </span>
                                        ) : (
                                            detail.value
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ))}
            </div>
        </AdminDialog>
    );
}
