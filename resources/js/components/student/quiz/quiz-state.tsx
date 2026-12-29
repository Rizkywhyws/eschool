import type { StudentQuizState } from '@/types/student-quiz';

const STATES: Record<StudentQuizState, { label: string; color: string }> = {
    upcoming: { label: 'Belum dibuka', color: 'text-slate-500' },
    open: { label: 'Dapat dikerjakan', color: 'text-blue-700' },
    in_progress: { label: 'Sedang dikerjakan', color: 'text-amber-700' },
    submitted: { label: 'Menunggu nilai', color: 'text-slate-600' },
    result: { label: 'Nilai dipublikasikan', color: 'text-emerald-700' },
    missed: { label: 'Terlewat', color: 'text-red-600' },
};

export function QuizState({ state }: { state: StudentQuizState }) {
    return (
        <span className={`text-xs font-medium ${STATES[state].color}`}>
            {STATES[state].label}
        </span>
    );
}
