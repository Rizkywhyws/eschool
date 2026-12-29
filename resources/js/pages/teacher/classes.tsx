import { TeacherPage } from '@/components/teacher/teacher-page';

export default function TeacherClasses() {
    return (
        <TeacherPage
            title="Kelas Saya"
            description="Kelas dan mata pelajaran yang tersedia berdasarkan penugasan Guru."
        />
    );
}

TeacherClasses.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Kelas Saya', href: '/guru/classes' },
    ],
};
