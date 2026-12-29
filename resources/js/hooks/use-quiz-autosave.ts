import { useCallback, useEffect, useRef, useState } from 'react';

import type { AnswerValue } from '@/types/quiz';
import type { SavedAnswer } from '@/types/student-quiz';

export type SaveStatus = 'saved' | 'pending' | 'saving' | 'error';

function toPayload(answers: Record<number, AnswerValue>): SavedAnswer[] {
    return Object.entries(answers).map(([questionId, value]) => ({
        question_id: Number(questionId),
        ...value,
    }));
}

function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);

    return match ? decodeURIComponent(match[1]) : '';
}

export function useQuizAutosave(
    attemptId: number,
    initial: SavedAnswer[],
    onClosed: () => void,
) {
    const [answers, setAnswers] = useState<Record<number, AnswerValue>>(() =>
        Object.fromEntries(
            initial.map(({ question_id, ...value }) => [question_id, value]),
        ),
    );
    const [status, setStatus] = useState<SaveStatus>('saved');
    const latest = useRef(answers);
    const version = useRef(0);
    const savedVersion = useRef(0);
    const saving = useRef(false);
    const stopped = useRef(false);
    const onClosedRef = useRef(onClosed);

    useEffect(() => {
        onClosedRef.current = onClosed;
    }, [onClosed]);

    const setAnswer = useCallback((questionId: number, value: AnswerValue) => {
        latest.current = { ...latest.current, [questionId]: value };
        version.current += 1;
        setAnswers(latest.current);
        setStatus('pending');
    }, []);

    const flush = useCallback(async () => {
        if (
            saving.current ||
            stopped.current ||
            version.current === savedVersion.current
        ) {
            return;
        }

        saving.current = true;
        const sending = version.current;
        setStatus('saving');

        try {
            const response = await fetch(
                `/student/quiz-attempts/${attemptId}/answers`,
                {
                    method: 'PUT',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-XSRF-TOKEN': xsrfToken(),
                    },
                    body: JSON.stringify({
                        answers: toPayload(latest.current),
                    }),
                },
            );

            if (response.status === 422) {
                const body = (await response.json()) as {
                    errors?: Record<string, string[]>;
                };

                if (body.errors?.attempt && !stopped.current) {
                    stopped.current = true;
                    onClosedRef.current();
                }
            }

            if (!response.ok) {
                throw new Error('save failed');
            }

            savedVersion.current = sending;
            setStatus(version.current === sending ? 'saved' : 'pending');
        } catch {
            setStatus('error');
        } finally {
            saving.current = false;
        }
    }, [attemptId]);

    useEffect(() => {
        const timer = window.setInterval(() => void flush(), 3000);
        const warn = (event: BeforeUnloadEvent) => {
            if (!stopped.current && version.current !== savedVersion.current) {
                event.preventDefault();
            }
        };
        window.addEventListener('beforeunload', warn);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener('beforeunload', warn);
            void flush();
        };
    }, [flush]);

    const payload = useCallback(() => toPayload(latest.current), []);
    const stop = useCallback(() => {
        stopped.current = true;
    }, []);
    const resume = useCallback(() => {
        stopped.current = false;
    }, []);

    return { answers, status, setAnswer, payload, stop, resume };
}
