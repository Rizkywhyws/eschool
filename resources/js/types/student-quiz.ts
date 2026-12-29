import type { Paginated, QuizQuestion } from '@/types/quiz';

export type StudentQuizState =
    | 'upcoming'
    | 'open'
    | 'in_progress'
    | 'submitted'
    | 'result'
    | 'missed';

export type StudentQuiz = {
    id: number;
    title: string;
    description: string | null;
    instructions: string | null;
    opens_at: string;
    closes_at: string;
    duration_minutes: number;
    questions_count: number;
    total_points: number;
    course_name: string;
    class_name: string;
    state: StudentQuizState;
};

export type StudentQuizIndexProps = {
    quizzes: Paginated<StudentQuiz>;
    courses: { id: number; name: string }[];
    filters: { search: string; course_id: number | string };
};

export type StudentQuizDetailProps = {
    quiz: StudentQuiz;
    attemptId: number | null;
};

export type SavedAnswer = {
    question_id: number;
    selected_option_ids: number[];
    answer_text: string;
};

export type StudentAttemptProps = {
    attempt: { id: number; expires_at: string; server_now: string };
    quiz: { id: number; title: string; instructions: string | null };
    questions: QuizQuestion[];
    answers: SavedAnswer[];
};
