import { TeacherPage } from '@/components/teacher/teacher-page';

export default function TeacherAnalytics() {
    return (
        <TeacherPage
            title="Analitik Pembelajaran"
            description="Ringkasan pembelajaran Guru berdasarkan data aktual yang tersedia."
        />
    );
}

TeacherAnalytics.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Analitik', href: '/guru/analytics' },
    ],
};
