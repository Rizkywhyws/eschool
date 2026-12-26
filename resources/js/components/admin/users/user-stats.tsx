import { GraduationCap, UserRound, UserRoundCheck, Users } from 'lucide-react';
import { StatCards } from '@/components/admin/dashboard/stat-cards';
import type { UserStats as Stats } from '@/types/managed-user';

const BLUE = 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300';

export function UserStats({ stats }: { stats: Stats }) {
    return (
        <StatCards
            stats={[
                {
                    label: 'Total Pengguna',
                    value: stats.total,
                    note: 'Seluruh akun',
                    icon: Users,
                    iconClass: BLUE,
                },
                {
                    label: 'Total Guru',
                    value: stats.guru,
                    note: 'Akun guru',
                    icon: GraduationCap,
                    iconClass:
                        'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
                },
                {
                    label: 'Total Murid',
                    value: stats.murid,
                    note: 'Akun murid',
                    icon: UserRound,
                    iconClass: BLUE,
                },
                {
                    label: 'Akun Aktif',
                    value: stats.active,
                    note: 'Memiliki akses',
                    icon: UserRoundCheck,
                    iconClass:
                        'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ]}
        />
    );
}
