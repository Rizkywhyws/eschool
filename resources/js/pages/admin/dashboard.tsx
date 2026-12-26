import { Head, usePage } from '@inertiajs/react';
import {
    Activity,
    BookOpen,
    CheckCircle2,
    ClipboardCheck,
    Contact,
    GraduationCap,
    School,
    UserPlus,
    Users,
    UsersRound,
} from 'lucide-react';
import { ClassDistribution } from '@/components/admin/dashboard/class-distribution';
import { RecentActivity } from '@/components/admin/dashboard/recent-activity';
import { StatCards } from '@/components/admin/dashboard/stat-cards';
import { AttentionList } from '@/components/admin/dashboard/attention-list';

const mockData = {
    stats: [
        {
            label: 'Total Pengguna',
            value: 727,
            note: 'Seluruh akun',
            icon: Users,
            iconClass: 'bg-blue-50 text-blue-600',
        },
        {
            label: 'Total Guru',
            value: 42,
            note: '40 Aktif',
            icon: Contact,
            iconClass: 'bg-violet-50 text-violet-600',
            noteClass: 'bg-emerald-50 text-emerald-700',
        },
        {
            label: 'Total Murid',
            value: 684,
            note: '+12 Baru',
            icon: UsersRound,
            iconClass: 'bg-blue-50 text-blue-600',
            noteClass: 'bg-blue-50 text-blue-700',
        },
        {
            label: 'Total Kelas',
            value: 21,
            note: 'Tingkat X–XII',
            icon: School,
            iconClass: 'bg-amber-50 text-amber-600',
        },
        {
            label: 'Mata Pelajaran',
            value: 16,
            note: 'Kurikulum Merdeka',
            icon: BookOpen,
            iconClass: 'bg-teal-50 text-teal-600',
        },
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
    const { auth, inactiveCount } = usePage<{ inactiveCount: number }>().props;

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="-m-4 flex min-h-full flex-1 flex-col gap-5 bg-slate-50 p-4 text-slate-900 md:-m-6 md:gap-6 md:p-6">
                <section className="relative overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-br from-white via-white to-blue-50/70 p-5 md:p-6">
                    <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-blue-100/40 blur-3xl" />

                    <div className="relative">
                        <div className="mb-2.5 flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                                <Activity className="size-4" />
                            </span>

                            <span className="text-[11px] font-semibold tracking-[0.12em] text-blue-700 uppercase">
                                Administrator Overview
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                            Dashboard
                        </h1>

                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
                            Selamat datang kembali,{' '}
                            <span className="font-semibold text-slate-700">
                                {auth.user?.name}
                            </span>
                            . Berikut ringkasan informasi akademik SiSekolah.
                        </p>
                    </div>
                </section>

                <StatCards stats={mockData.stats} />
                <AttentionList inactiveCount={inactiveCount} />

                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
                    <ClassDistribution
                        academicYear={mockData.academicYear}
                        grades={mockData.grades}
                        assignmentCoverage={mockData.assignmentCoverage}
                        materialCount={mockData.materialCount}
                    />
                    <RecentActivity activities={mockData.activities} />
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                    <p className="text-[10px] text-slate-400">
                        SiSekolah · Sistem Informasi Pembelajaran
                    </p>

                    <p className="text-[10px] text-slate-400">
                        Data simulasi untuk demonstrasi
                    </p>
                </footer>
            </div>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/admin/dashboard' }],
};
