import { TeacherPage } from '@/components/teacher/teacher-page';

export default function TeacherCalendar() {
    return (
        <TeacherPage
            title="Kalender Guru"
            description="Agenda mengajar dan aktivitas pembelajaran pada kelas yang Anda ampu."
        />
    );
}

TeacherCalendar.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Kalender', href: '/guru/calendar' },
    ],
};
