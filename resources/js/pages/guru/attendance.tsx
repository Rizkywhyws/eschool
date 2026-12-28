import { TeacherPage } from '@/components/teacher/teacher-page';

export default function TeacherAttendance() {
    return (
        <TeacherPage
            title="Presensi"
            description="Ruang untuk sesi presensi dan rekap kehadiran kelas."
        />
    );
}

TeacherAttendance.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Presensi', href: '/guru/attendance' },
    ],
};
