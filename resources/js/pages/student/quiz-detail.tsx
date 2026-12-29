import { Link, router, usePage } from '@inertiajs/react';
import { Play } from 'lucide-react';

import { QuizState } from '@/components/student/quiz/quiz-state';
import { TeacherPage as PageShell } from '@/components/teacher/teacher-page';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { formatDateTime, PANEL, withErrorToast } from '@/lib/quiz';
import type { StudentQuizDetailProps } from '@/types/student-quiz';

export default function StudentQuizDetail() {
    const { quiz, attemptId } = usePage<StudentQuizDetailProps>().props;

    function start() {
        confirmAction({
            title: 'Mulai Kuis?',
            description: `Waktu ${quiz.duration_minutes} menit mulai berjalan dan tidak dapat dijeda. Batasnya tidak melewati jadwal tutup. Anda hanya mendapat satu kesempatan.`,
            confirmText: 'Mulai',
            icon: Play,
            onConfirm: (callbacks) =>
                router.post(
                    `/student/quizzes/${quiz.id}/attempts`,
                    {},
                    withErrorToast(callbacks),
                ),
        });
    }

    return (
        <PageShell
            title={quiz.title}
            description={`${quiz.course_name}, ${quiz.class_name}`}
            actions={
                <Button variant="outline" asChild>
                    <Link href="/student/quizzes">Kembali</Link>
                </Button>
            }
        >
            <section className={`${PANEL} space-y-5 p-5`}>
                <QuizState state={quiz.state} />

                <dl className="grid gap-4 text-sm sm:grid-cols-4">
                    {[
                        ['Dibuka', formatDateTime(quiz.opens_at)],
                        ['Ditutup', formatDateTime(quiz.closes_at)],
                        ['Durasi', `${quiz.duration_minutes} menit`],
                        [
                            'Soal',
                            `${quiz.questions_count} soal, ${quiz.total_points} poin`,
                        ],
                    ].map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-xs text-slate-500">{label}</dt>
                            <dd className="mt-1 font-medium text-slate-900">
                                {value}
                            </dd>
                        </div>
                    ))}
                </dl>

                {quiz.description && (
                    <p className="text-sm whitespace-pre-wrap text-slate-600">
                        {quiz.description}
                    </p>
                )}
                {quiz.instructions && (
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                            Instruksi
                        </h2>
                        <p className="mt-1 text-sm whitespace-pre-wrap text-slate-600">
                            {quiz.instructions}
                        </p>
                    </div>
                )}

                {quiz.state === 'open' && (
                    <Button onClick={start}>Mulai Mengerjakan</Button>
                )}
                {quiz.state === 'in_progress' && attemptId && (
                    <Button asChild>
                        <Link href={`/student/quiz-attempts/${attemptId}`}>
                            Lanjutkan Mengerjakan
                        </Link>
                    </Button>
                )}
                {quiz.state === 'submitted' && (
                    <p className="text-sm text-slate-500">
                        Jawaban sudah dikumpulkan. Nilai muncul setelah
                        dipublikasikan Guru.
                    </p>
                )}
            </section>
        </PageShell>
    );
}

StudentQuizDetail.layout = {
    breadcrumbs: [
        { title: 'Kuis', href: '/student/quizzes' },
        { title: 'Detail Kuis', href: '/student/quizzes' },
    ],
};
