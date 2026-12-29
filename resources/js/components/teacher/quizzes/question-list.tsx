import { router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { QUESTION_TYPE_LABELS, withErrorToast } from '@/lib/quiz';
import type { QuizQuestion } from '@/types/quiz';

type Props = {
    quizId: number;
    questions: QuizQuestion[];
    editable: boolean;
    onEdit: (question: QuizQuestion) => void;
};

export function QuestionList({ quizId, questions, editable, onEdit }: Props) {
    const [reordering, setReordering] = useState(false);

    function move(index: number, step: -1 | 1) {
        const ids = questions.map((question) => question.id);
        [ids[index], ids[index + step]] = [ids[index + step], ids[index]];

        router.put(
            `/teacher/quizzes/${quizId}/questions/order`,
            { question_ids: ids },
            {
                preserveScroll: true,
                onStart: () => setReordering(true),
                onFinish: () => setReordering(false),
                onError: (errors) =>
                    toast.error(Object.values(errors)[0] as string),
            },
        );
    }

    function remove(question: QuizQuestion) {
        confirmAction({
            title: 'Hapus Pertanyaan?',
            description: `Pertanyaan nomor ${question.position} beserta pilihannya akan dihapus.`,
            confirmText: 'Ya, Hapus',
            tone: 'danger',
            icon: Trash2,
            onConfirm: (callbacks) =>
                router.delete(
                    `/teacher/quizzes/${quizId}/questions/${question.id}`,
                    withErrorToast(callbacks),
                ),
        });
    }

    if (questions.length === 0) {
        return (
            <p className="p-10 text-center text-sm text-slate-500">
                Belum ada pertanyaan. Tambahkan minimal satu sebelum
                menerbitkan.
            </p>
        );
    }

    return (
        <ol className="divide-y divide-slate-100">
            {questions.map((question, index) => (
                <li key={question.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <p className="text-xs text-slate-500">
                            Soal {index + 1},{' '}
                            {QUESTION_TYPE_LABELS[question.type].toLowerCase()},{' '}
                            {question.points} poin
                        </p>
                        {editable && (
                            <div className="flex gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Naikkan urutan"
                                    disabled={reordering || index === 0}
                                    onClick={() => move(index, -1)}
                                >
                                    <ArrowUp className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Turunkan urutan"
                                    disabled={
                                        reordering ||
                                        index === questions.length - 1
                                    }
                                    onClick={() => move(index, 1)}
                                >
                                    <ArrowDown className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Ubah pertanyaan"
                                    onClick={() => onEdit(question)}
                                >
                                    <Pencil className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Hapus pertanyaan"
                                    onClick={() => remove(question)}
                                >
                                    <Trash2 className="size-4 text-red-600" />
                                </Button>
                            </div>
                        )}
                    </div>
                    <p className="text-sm whitespace-pre-wrap text-slate-900">
                        {question.prompt}
                    </p>
                    {question.options.length > 0 && (
                        <ul className="space-y-1 text-sm text-slate-600">
                            {question.options.map((option) => (
                                <li
                                    key={option.id}
                                    className={
                                        option.is_correct
                                            ? 'font-semibold text-blue-700'
                                            : undefined
                                    }
                                >
                                    {option.text}
                                    {option.is_correct && ' (kunci)'}
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ol>
    );
}
