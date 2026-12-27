import { StatCards } from '@/components/admin/dashboard/stat-cards';
import type { UserStats as Stats } from '@/types/managed-user';

export function UserStats({ stats }: { stats: Stats }) {
    return (
        <StatCards
            stats={[
                {
                    label: 'Total Pengguna',
                    value: stats.total,
                    note: 'Seluruh akun',
                },
                {
                    label: 'Total Guru',
                    value: stats.guru,
                    note: 'Akun guru',
                },
                {
                    label: 'Total Murid',
                    value: stats.murid,
                    note: 'Akun murid',
                },
                {
                    label: 'Akun Aktif',
                    value: stats.active,
                    note: 'Memiliki akses',
                },
            ]}
        />
    );
}
