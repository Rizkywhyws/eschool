import { FIELD } from '@/lib/quiz';
import type { AnswerValue, QuizQuestion } from '@/types/quiz';

type Props = {
    question: QuizQuestion;
    value: AnswerValue;
    onChange: (value: AnswerValue) => void;
    disabled?: boolean;
};

export function QuestionAnswerField({
    question,
    value,
    onChange,
    disabled = false,
}: Props) {
    if (question.type === 'essay') {
        return (
            <textarea
                aria-label="Jawaban esai"
                className={`${FIELD} min-h-40 resize-y`}
                maxLength={20000}
                placeholder="Tulis jawaban Anda"
                disabled={disabled}
                value={value.answer_text}
                onChange={(event) =>
                    onChange({ ...value, answer_text: event.target.value })
                }
            />
        );
    }

    const isSingle = question.type === 'single_choice';

    function select(optionId: number, checked: boolean) {
        const others = value.selected_option_ids.filter(
            (id) => id !== optionId,
        );
        const next = isSingle
            ? [optionId]
            : checked
              ? [...others, optionId]
              : others;

        onChange({ ...value, selected_option_ids: next });
    }

    return (
        <fieldset className="space-y-2" disabled={disabled}>
            <legend className="mb-2 text-xs text-slate-500">
                {isSingle
                    ? 'Pilih satu jawaban'
                    : 'Pilih semua jawaban yang benar'}
            </legend>
            {question.options.map((option) => (
                <label
                    key={option.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 has-checked:border-blue-500 has-checked:bg-blue-50"
                >
                    <input
                        type={isSingle ? 'radio' : 'checkbox'}
                        name={`question-${question.id}`}
                        className="mt-1 size-4 accent-blue-600"
                        checked={value.selected_option_ids.includes(option.id)}
                        onChange={(event) =>
                            select(option.id, event.target.checked)
                        }
                    />
                    <span>{option.text}</span>
                </label>
            ))}
        </fieldset>
    );
}
