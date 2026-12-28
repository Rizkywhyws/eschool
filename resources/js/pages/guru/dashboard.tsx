import { Link } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    ClipboardList,
    UsersRound,
} from 'lucide-react';
import { TeacherPage } from '@/components/teacher/teacher-page';

const destinations = [
    {
        title: 'Kelas Saya',
        description: 'Lihat kelas dan mata pelajaran dari penugasan Anda.',
        href: '/guru/classes',
        icon: UsersRound,
    },
    {
        title: 'Kalender',
        description: 'Agenda mengajar dan aktivitas pembelajaran.',
        href: '/guru/calendar',
        icon: CalendarDays,
    },
    {
        title: 'Materi',
        description: 'Kelola materi untuk kelas yang Anda ampu.',
        href: '/guru/materials',
        icon: BookOpen,
    },
    {
        title: 'Tugas',
        description: 'Kelola tugas dan tinjau pengumpulan Murid.',
        href: '/guru/assignments',
        icon: ClipboardList,
    },
];

export default function TeacherDashboard() {
    return (
        <TeacherPage
            title="Dashboard Guru"
            description="Ruang kerja untuk kelas, agenda, dan aktivitas pembelajaran Anda."
        >
            <section
                aria-label="Navigasi aktivitas Guru"
                className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
            >
                {destinations.map(
                    ({ title, description, href, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-200 hover:bg-blue-50/30 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
                        >
                            <Icon className="size-5 text-blue-700" />
                            <h2 className="mt-4 text-sm font-semibold text-slate-900">
                                {title}
                            </h2>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {description}
                            </p>
                        </Link>
                    ),
                )}
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">
                    Ringkasan pembelajaran
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Ringkasan kelas, tugas, kuis, dan presensi akan muncul
                    setelah sumber data Guru tersedia.
                </p>
            </section>
        </TeacherPage>
    );
}

TeacherDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: '/guru/dashboard' }],
};
