import { Head, usePage } from '@inertiajs/react';
import { AdminPage } from '@/components/admin/admin-page';
import { AttentionList } from '@/components/admin/dashboard/attention-list';
import { ClassDistribution } from '@/components/admin/dashboard/class-distribution';
import { RecentActivity } from '@/components/admin/dashboard/recent-activity';
import { StatCards } from '@/components/admin/dashboard/stat-cards';
import type { ActivityItem } from '@/components/admin/dashboard/recent-activity';
import type { Grade } from '@/components/admin/dashboard/class-distribution';
import type { Stat } from '@/components/admin/dashboard/stat-cards';

type DashboardProps = {
    stats: Stat[];
    academicYear: string | null;
    grades: Grade[];
    averageStudentsPerClass: number;
    inactiveCount: number;
    activities: ActivityItem[];
};

export default function AdminDashboard() {
    const { auth, ...dashboard } = usePage<
        DashboardProps & { auth: { user?: { name: string } } }
    >().props;

    return (
        <AdminPage
            title="Dashboard"
            titleWeight="bold"
            headerVariant="plain"
            description={
                <>
                    Selamat datang kembali,{' '}
                    <span className="font-semibold text-slate-700">
                        {auth.user?.name}
                    </span>
                    . Berikut ringkasan informasi akademik SiSekolah.
                </>
            }
        >
            <Head title="Dashboard Admin" />
            <StatCards stats={dashboard.stats} />
            <AttentionList inactiveCount={dashboard.inactiveCount} />
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
                <ClassDistribution
                    academicYear={dashboard.academicYear}
                    grades={dashboard.grades}
                    averageStudentsPerClass={dashboard.averageStudentsPerClass}
                />
                <RecentActivity activities={dashboard.activities} />
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                <p className="text-xs text-slate-400">
                    SiSekolah · Sistem Informasi Pembelajaran
                </p>
                <p className="text-xs text-slate-400">
                    Ringkasan berdasarkan data aplikasi
                </p>
            </footer>
        </AdminPage>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/admin/dashboard' }],
};
