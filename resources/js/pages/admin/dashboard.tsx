
import { Head, usePage } from '@inertiajs/react';
import {
    BookOpen,
    CheckCircle2,
    ClipboardCheck,
    GraduationCap,
    UserPlus,
} from 'lucide-react';

import { AdminPage } from '@/components/admin/admin-page';
import { AttentionList } from '@/components/admin/dashboard/attention-list';
import { ClassDistribution } from '@/components/admin/dashboard/class-distribution';
import { RecentActivity } from '@/components/admin/dashboard/recent-activity';
import { StatCards } from '@/components/admin/dashboard/stat-cards';

const mockData = {
    stats: [
        { label: 'Total Pengguna', value: 727, note: 'Seluruh akun' },
        { label: 'Total Guru', value: 42, note: '40 Aktif' },
        { label: 'Total Murid', value: 684, note: '+12 Baru' },
        { label: 'Total Kelas', value: 21, note: 'Tingkat X–XII' },
        { label: 'Mata Pelajaran', value: 16, note: 'Kurikulum Merdeka' },
    ],

    academicYear: '2026/2027',

    grades: [
        { name: 'Kelas X', groups: 7, students: 238 },
        { name: 'Kelas XI', groups: 7, students: 226 },
        { name: 'Kelas XII', groups: 7, students: 220 },
    ],

    assignmentCoverage: 98,
    materialCount: 146,

    activities: [
        {
            id: 1,
            text: 'Guru Matematika menerbitkan materi',
            subject: 'Turunan Fungsi',
            meta: 'XI IPA 1 · 15 menit lalu',
            icon: BookOpen,
            color: 'bg-blue-50 text-blue-600',
        },
        {
            id: 2,
            text: 'Akun baru ditambahkan untuk',
            subject: 'Guru Informatika',
            meta: 'Manajemen Pengguna · 1 jam lalu',
            icon: UserPlus,
            color: 'bg-violet-50 text-violet-600',
        },
        {
            id: 3,
            text: 'Guru Fisika membuat tugas',
            subject: 'Hukum Newton',
            meta: 'XII IPA 2 · 2 jam lalu',
            icon: ClipboardCheck,
            color: 'bg-amber-50 text-amber-600',
        },
        {
            id: 4,
            text: '34 murid mengumpulkan tugas',
            subject: 'Fisika',
            meta: 'XI IPA 1 · Hari ini, 09.40 WIB',
            icon: CheckCircle2,
            color: 'bg-emerald-50 text-emerald-600',
        },
        {
            id: 5,
            text: 'Guru Biologi menilai tugas',
            subject: 'Sistem Pencernaan',
            meta: 'XI IPA 3 · Hari ini, 08.15 WIB',
            icon: GraduationCap,
            color: 'bg-teal-50 text-teal-600',
        },
    ],
};

export default function AdminDashboard() {
    const { auth, inactiveCount } = usePage<{
        inactiveCount: number;
    }>().props;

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
            {/* Menimpa judul tab browser dari AdminPage. */}
            <Head title="Dashboard Admin" />

            <StatCards stats={mockData.stats} />

            <AttentionList inactiveCount={inactiveCount} />

            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
                <ClassDistribution
                    academicYear={mockData.academicYear}
                    grades={mockData.grades}
                    assignmentCoverage={mockData.assignmentCoverage}
                    materialCount={mockData.materialCount}
                />

                <RecentActivity activities={mockData.activities} />
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                <p className="text-xs text-slate-400">
                    SiSekolah · Sistem Informasi Pembelajaran
                </p>

                <p className="text-xs text-slate-400">
                    Data simulasi untuk demonstrasi
                </p>
            </footer>
        </AdminPage>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/admin/dashboard' }],
};
