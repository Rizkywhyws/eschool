import { Link, router, usePage } from '@inertiajs/react';
import { Eye, Plus, Send, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';

import { TeacherPage } from '@/components/teacher/teacher-page';
import { QuestionFormDialog } from '@/components/teacher/quizzes/question-form-dialog';
import { QuestionList } from '@/components/teacher/quizzes/question-list';
import { QuizFormDialog } from '@/components/teacher/quizzes/quiz-form-dialog';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { formatDateTime, PANEL, withErrorToast } from '@/lib/quiz';
import type { QuizDetailProps, QuizQuestion } from '@/types/quiz';

export default function TeacherQuizDetail() {
    const { quiz, questions, assignments } = usePage<QuizDetailProps>().props;
    const [editingSettings, setEditingSettings] = useState(false);
    const [question, setQuestion] = useState<QuizQuestion | null | undefined>(
        undefined,
    );
    const isDraft = quiz.status === 'draft';
    const attempted = quiz.attempts_count > 0;
    const url = `/teacher/quizzes/${quiz.id}`;

    function publish() {
        confirmAction({
            title: 'Terbitkan Kuis?',
            description:
                'Murid di kelas ini dapat mengerjakan kuis sesuai jadwal. Pertanyaan dikunci selama kuis terbit.',
            confirmText: 'Terbitkan',
            tone: 'success',
            icon: Send,
            success: {
                title: 'Kuis Diterbitkan',
                description: 'Kuis tersedia sesuai jadwal.',
            },
            onConfirm: (callbacks) =>
                router.post(`${url}/publish`, {}, withErrorToast(callbacks)),
        });
    }

    function unpublish() {
        confirmAction({
            title: 'Tarik ke Draft?',
            description:
                'Kuis tidak terlihat oleh Murid sampai diterbitkan lagi.',
            confirmText: 'Tarik ke Draft',
            icon: Undo2,
            onConfirm: (callbacks) =>
                router.post(`${url}/unpublish`, {}, withErrorToast(callbacks)),
        });
    }

    function destroy() {
        confirmAction({
            title: 'Hapus Kuis?',
            description: `Kuis "${quiz.title}" beserta pertanyaannya akan dihapus.`,
            confirmText: 'Ya, Hapus',
            tone: 'danger',
            icon: Trash2,
            onConfirm: (callbacks) =>
                router.delete(url, withErrorToast(callbacks)),
        });
    }

    return (
        <TeacherPage
            title={quiz.title}
            description={`${quiz.assignment.class_name}, ${quiz.assignment.course_name}, ${quiz.assignment.academic_year}`}
            actions={
                <>
                    <Button variant="outline" asChild>
                        <Link href={`${url}/preview`}>
                            <Eye className="size-4" />
                            Preview
                        </Link>
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setEditingSettings(true)}
                    >
                        Pengaturan
                    </Button>
                    {isDraft && (
                        <Button
                            onClick={publish}
                            disabled={questions.length === 0}
                        >
                            Terbitkan
                        </Button>
                    )}
                    {!isDraft && !attempted && (
                        <Button variant="outline" onClick={unpublish}>
                            Tarik ke Draft
                        </Button>
                    )}
                </>
            }
        >
            <dl className={`${PANEL} grid gap-4 p-5 text-sm sm:grid-cols-4`}>
                {[
                    ['Status', isDraft ? 'Draft' : 'Terbit'],
                    ['Dibuka', formatDateTime(quiz.opens_at)],
                    ['Ditutup', formatDateTime(quiz.closes_at)],
                    [
                        'Durasi',
                        `${quiz.duration_minutes} menit, ${quiz.total_points} poin`,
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

            <section className={`${PANEL} overflow-hidden`}>
                <header className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Pertanyaan
                        </h2>
                        {!isDraft && (
                            <p className="mt-1 text-xs text-slate-500">
                                Pertanyaan dikunci selama kuis terbit.
                            </p>
                        )}
                    </div>
                    {isDraft && (
                        <Button onClick={() => setQuestion(null)}>
                            <Plus className="size-4" />
                            Tambah
                        </Button>
                    )}
                </header>
                <QuestionList
                    quizId={quiz.id}
                    questions={questions}
                    editable={isDraft}
                    onEdit={setQuestion}
                />
            </section>

            {!attempted && (
                <div className="flex justify-end">
                    <Button variant="ghost" onClick={destroy}>
                        <Trash2 className="size-4 text-red-600" />
                        Hapus Kuis
                    </Button>
                </div>
            )}

            {editingSettings && (
                <QuizFormDialog
                    quiz={quiz}
                    assignments={assignments}
                    onClose={() => setEditingSettings(false)}
                />
            )}
            {question !== undefined && (
                <QuestionFormDialog
                    quizId={quiz.id}
                    question={question}
                    onClose={() => setQuestion(undefined)}
                />
            )}
        </TeacherPage>
    );
}

TeacherQuizDetail.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/teacher/dashboard' },
        { title: 'Kuis & Penilaian', href: '/teacher/quizzes' },
        { title: 'Detail Kuis', href: '/teacher/quizzes' },
    ],
};
