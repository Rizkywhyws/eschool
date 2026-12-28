import { TeacherPage } from '@/components/teacher/teacher-page';

export default function TeacherQuizzes() {
    return (
        <TeacherPage
            title="Kuis & Penilaian"
            description="Ruang untuk mengelola kuis, koreksi jawaban, nilai, dan publikasi hasil."
        />
    );
}

TeacherQuizzes.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Kuis & Penilaian', href: '/guru/quizzes' },
    ],
};
