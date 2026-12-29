import { router, usePage } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { QuestionAnswerField } from '@/components/quiz/question-answer-field';
import { TeacherPage as PageShell } from '@/components/teacher/teacher-page';
import { Button } from '@/components/ui/button';
import { useQuizAutosave } from '@/hooks/use-quiz-autosave';
import { confirmAction } from '@/lib/confirm';
import { PANEL, withErrorToast } from '@/lib/quiz';
import type { AnswerValue } from '@/types/quiz';
import type { StudentAttemptProps } from '@/types/student-quiz';

const SAVE_LABELS = {
    saved: 'Jawaban tersimpan',
    pending: 'Belum tersimpan',
    saving: 'Menyimpan...',
    error: 'Gagal menyimpan, akan dicoba lagi',
};

const EMPTY: AnswerValue = { selected_option_ids: [], answer_text: '' };

function isAnswered(value: AnswerValue | undefined): boolean {
    return Boolean(
        value &&
        (value.selected_option_ids.length > 0 || value.answer_text.trim()),
    );
}

export default function StudentQuizAttempt() {
    const { attempt, quiz, questions, answers } =
        usePage<StudentAttemptProps>().props;
    const goToDetail = useCallback(
        () => router.visit(`/student/quizzes/${quiz.id}`),
        [quiz.id],
    );
    const autosave = useQuizAutosave(attempt.id, answers, goToDetail);
    const { payload, stop, resume } = autosave;
    const [index, setIndex] = useState(0);
    const [clockOffset] = useState(
        () => Date.parse(attempt.server_now) - Date.now(),
    );
    const [now, setNow] = useState(() => Date.now() + clockOffset);
    const submitting = useRef(false);
    const lastAutoSubmit = useRef(0);

    const remaining = Math.max(
        0,
        Math.ceil((Date.parse(attempt.expires_at) - now) / 1000),
    );
    const question = questions[index];
    const answered = questions.filter((item) =>
        isAnswered(autosave.answers[item.id]),
    ).length;

    const submitOptions = useCallback(
        () => ({
            onStart: () => {
                submitting.current = true;
                stop();
            },
            onFinish: () => {
                submitting.current = false;
                resume();
            },
        }),
        [stop, resume],
    );

    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(Date.now() + clockOffset),
            1000,
        );

        return () => window.clearInterval(timer);
    }, [clockOffset]);

    useEffect(() => {
        if (
            remaining > 0 ||
            submitting.current ||
            now - lastAutoSubmit.current < 5000
        ) {
            return;
        }

        lastAutoSubmit.current = now;
        router.post(
            `/student/quiz-attempts/${attempt.id}/submit`,
            { answers: payload() },
            {
                ...submitOptions(),
                onError: (errors) => toast.error(Object.values(errors)[0]),
            },
        );
    }, [remaining, now, attempt.id, payload, submitOptions]);

    function confirmSubmit() {
        const empty = questions.length - answered;

        confirmAction({
            title: 'Kumpulkan Jawaban?',
            description:
                empty > 0
                    ? `${empty} soal belum dijawab. Jawaban tidak dapat diubah setelah dikumpulkan.`
                    : 'Jawaban tidak dapat diubah setelah dikumpulkan.',
            confirmText: 'Kumpulkan',
            icon: Send,
            onConfirm: (callbacks) =>
                router.post(
                    `/student/quiz-attempts/${attempt.id}/submit`,
                    { answers: payload() },
                    { ...withErrorToast(callbacks), ...submitOptions() },
                ),
        });
    }

    const minutes = Math.floor(remaining / 60);
    const seconds = String(remaining % 60).padStart(2, '0');

    return (
        <PageShell
            title={quiz.title}
            description={`${answered} dari ${questions.length} soal terjawab.`}
            actions={
                <div className="text-right" role="timer">
                    <p className="text-xs text-slate-500">Sisa waktu</p>
                    <p
                        className={`text-2xl font-bold tabular-nums ${remaining <= 60 ? 'text-red-600' : 'text-slate-900'}`}
                    >
                        {minutes}:{seconds}
                    </p>
                </div>
            }
        >
            {quiz.instructions && (
                <p className="px-1 text-sm whitespace-pre-wrap text-slate-600">
                    {quiz.instructions}
                </p>
            )}

            <nav aria-label="Nomor soal" className="flex flex-wrap gap-2">
                {questions.map((item, position) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setIndex(position)}
                        aria-current={position === index ? 'step' : undefined}
                        aria-label={`Soal ${position + 1}${isAnswered(autosave.answers[item.id]) ? ', terjawab' : ', belum dijawab'}`}
                        className={`size-9 rounded-lg border text-sm font-medium ${
                            isAnswered(autosave.answers[item.id])
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600'
                        } ${position === index ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                    >
                        {position + 1}
                    </button>
                ))}
            </nav>

            <section className={`${PANEL} space-y-4 p-5`}>
                <p className="text-xs text-slate-500">
                    Soal {index + 1}, {question.points} poin
                </p>
                <p className="text-sm whitespace-pre-wrap text-slate-900">
                    {question.prompt}
                </p>
                <QuestionAnswerField
                    key={question.id}
                    question={question}
                    value={autosave.answers[question.id] ?? EMPTY}
                    disabled={remaining === 0}
                    onChange={(value) => autosave.setAnswer(question.id, value)}
                />
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500" role="status">
                    {SAVE_LABELS[autosave.status]}
                </p>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        disabled={index === 0}
                        onClick={() => setIndex(index - 1)}
                    >
                        Sebelumnya
                    </Button>
                    <Button
                        variant="outline"
                        disabled={index === questions.length - 1}
                        onClick={() => setIndex(index + 1)}
                    >
                        Berikutnya
                    </Button>
                    <Button onClick={confirmSubmit}>Kumpulkan</Button>
                </div>
            </div>
        </PageShell>
    );
}

StudentQuizAttempt.layout = {
    breadcrumbs: [
        { title: 'Kuis', href: '/student/quizzes' },
        { title: 'Pengerjaan', href: '/student/quizzes' },
    ],
};
