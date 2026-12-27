
import { Link, router, usePage } from '@inertiajs/react';
import { Plus, Power, Trash2, UserCheck } from 'lucide-react';
import { useState } from 'react';

import { AdminPage } from '@/components/admin/admin-page';
import { ActivationNotice } from '@/components/admin/users/activation-notice';
import { ImportUserDialog } from '@/components/admin/users/import-user.dialog';
import { UserDetailDialog } from '@/components/admin/users/user-detail-dialog';
import { UserFilters } from '@/components/admin/users/user-filters';
import { UserFormDialog } from '@/components/admin/users/user-form-dialog';
import { UserStats } from '@/components/admin/users/user-stats';
import { UserTable } from '@/components/admin/users/user-table';
import type { UserAction } from '@/components/admin/users/user-table';

import { Button } from '@/components/ui/button';
import { useUserFilters } from '@/hooks/use-user-filters';
import type { UserFilterValues } from '@/hooks/use-user-filters';
import { confirmAction } from '@/lib/confirm';
import { cn } from '@/lib/utils';
import { panel } from '@/components/admin/panel';

import type {
    ActivationCard,
    ManagedUser,
    PaginatedUsers,
    UserStats as Stats,
} from '@/types/managed-user';

type PageProps = {
    users: PaginatedUsers;
    filters: UserFilterValues;
    stats: Stats;
    flash: {
        success?: string;
        warning?: string;
        activation_card?: ActivationCard;
        activation_cards?: ActivationCard[];
    };
};

type ActiveDialog =
    | { type: 'create' }
    | { type: 'detail' | 'edit'; user: ManagedUser }
    | null;

function confirmDelete(user: ManagedUser) {
    confirmAction({
        title: 'Hapus Pengguna?',
        description: `Akun ${user.name} (${user.user_code}) akan dihapus permanen.`,
        confirmText: 'Ya, Hapus',
        icon: Trash2,
        success: {
            title: 'Pengguna Dihapus!',
            description: `Akun ${user.name} telah dihapus.`,
            tone: 'danger',
        },
        onConfirm: (callbacks) =>
            router.delete(`/admin/users/${user.id}`, callbacks),
    });
}

function confirmStatus(user: ManagedUser) {
    const action = user.is_active ? 'Nonaktifkan' : 'Aktifkan';

    confirmAction({
        title: `${action} Akun?`,
        description: user.is_active
            ? `${user.name} tidak akan bisa mengakses sistem. Data terkait tetap disimpan.`
            : `${user.name} akan bisa mengakses sistem kembali.`,
        confirmText: `Ya, ${action}`,
        tone: user.is_active ? 'danger' : 'success',
        icon: user.is_active ? Power : UserCheck,
        success: {
            title: 'Status Diperbarui!',
            description: `Status akun ${user.name} berhasil diubah.`,
        },
        onConfirm: (callbacks) =>
            router.patch(
                `/admin/users/${user.id}/status`,
                { is_active: !user.is_active },
                callbacks,
            ),
    });
}

export default function AdminUsers() {
    const { users, filters, stats, flash } = usePage<PageProps>().props;

    const { values, setValues, goToPage } = useUserFilters(filters);
    const [dialog, setDialog] = useState<ActiveDialog>(null);

    const closeDialog = () => setDialog(null);

    function handleAction(type: UserAction, user: ManagedUser) {
        if (type === 'delete') {
            confirmDelete(user);
        } else if (type === 'status') {
            confirmStatus(user);
        } else {
            setDialog({ type, user });
        }
    }

    const cards = flash.activation_cards?.length
        ? flash.activation_cards
        : flash.activation_card
          ? [flash.activation_card]
          : [];

    return (
        <>
            <AdminPage
                title="Manajemen Pengguna"
                titleWeight='bold'
                description="Kelola akun Guru dan Murid yang memiliki akses ke platform SiSekolah."
                headerVariant="plain"
                actions={
                    <>
                        <Button variant="outline" asChild>
                            <Link href="/admin/activations">
                                Riwayat Aktivasi
                            </Link>
                        </Button>

                        <ImportUserDialog />

                        <Button onClick={() => setDialog({ type: 'create' })}>
                            <Plus />
                            Tambah Pengguna
                        </Button>
                    </>
                }
            >
                <ActivationNotice
                    success={flash.success}
                    warning={flash.warning}
                    cards={cards}
                />

                <UserStats stats={stats} />

                <section className={cn(panel, 'overflow-hidden bg-white')}>
                    <header className="px-5 py-4">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Daftar Pengguna
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Kelola informasi dan hak akses setiap akun.
                        </p>
                    </header>

                    <UserFilters values={values} onChange={setValues} />

                    <UserTable
                        users={users}
                        onAction={handleAction}
                        onPageChange={goToPage}
                    />
                </section>
            </AdminPage>

            {(dialog?.type === 'create' || dialog?.type === 'edit') && (
                <UserFormDialog
                    user={dialog.type === 'edit' ? dialog.user : null}
                    onClose={closeDialog}
                />
            )}

            {dialog?.type === 'detail' && (
                <UserDetailDialog user={dialog.user} onClose={closeDialog} />
            )}
        </>
    );
}

AdminUsers.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Manajemen Pengguna', href: '/admin/users' },
    ],
};
