import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { QuestionAnswerField } from '@/components/quiz/question-answer-field';
import { TeacherPage } from '@/components/teacher/teacher-page';
import { Button } from '@/components/ui/button';
import { PANEL } from '@/lib/quiz';
import type { AnswerValue, QuizPreviewProps } from '@/types/quiz';

export default function TeacherQuizPreview() {
    const { quiz, questions } = usePage<QuizPreviewProps>().props;
    const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});

    return (
        <TeacherPage
            title={`Preview: ${quiz.title}`}
            description={`${quiz.duration_minutes} menit, ${quiz.total_points} poin. Jawaban pada halaman ini tidak disimpan.`}
            actions={
                <Button variant="outline" asChild>
                    <Link href={`/teacher/quizzes/${quiz.id}`}>Kembali</Link>
                </Button>
            }
        >
            {quiz.instructions && (
                <section className={`${PANEL} p-5`}>
                    <h2 className="text-base font-semibold text-slate-900">
                        Instruksi
                    </h2>
                    <p className="mt-2 text-sm whitespace-pre-wrap text-slate-600">
                        {quiz.instructions}
                    </p>
                </section>
            )}

            {questions.length === 0 && (
                <p
                    className={`${PANEL} p-10 text-center text-sm text-slate-500`}
                >
                    Belum ada pertanyaan untuk ditampilkan.
                </p>
            )}

            {questions.map((question, index) => (
                <section key={question.id} className={`${PANEL} space-y-4 p-5`}>
                    <p className="text-xs text-slate-500">
                        Soal {index + 1}, {question.points} poin
                    </p>
                    <p className="text-sm whitespace-pre-wrap text-slate-900">
                        {question.prompt}
                    </p>
                    <QuestionAnswerField
                        question={question}
                        value={
                            answers[question.id] ?? {
                                selected_option_ids: [],
                                answer_text: '',
                            }
                        }
                        onChange={(value) =>
                            setAnswers((current) => ({
                                ...current,
                                [question.id]: value,
                            }))
                        }
                    />
                </section>
            ))}
        </TeacherPage>
    );
}

TeacherQuizPreview.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/teacher/dashboard' },
        { title: 'Kuis & Penilaian', href: '/teacher/quizzes' },
        { title: 'Preview', href: '/teacher/quizzes' },
    ],
};
