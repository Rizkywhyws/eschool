import type { AssignmentOption, PaginatedTasks } from '@/types/task';

export type QuestionType = 'single_choice' | 'multiple_choice' | 'essay';

export type QuizSummary = {
    id: number;
    title: string;
    description: string | null;
    instructions: string | null;
    opens_at: string;
    closes_at: string;
    duration_minutes: number;
    multi_select_scoring: 'exact' | 'partial';
    show_answer_key: boolean;
    status: 'draft' | 'published';
    questions_count: number;
    attempts_count: number;
    total_points: number;
    assignment: {
        id: number;
        class_name: string;
        course_name: string;
        academic_year: string;
    };
};

export type QuizOption = {
    id: number;
    text: string;
    is_correct?: boolean;
};

export type QuizQuestion = {
    id: number;
    type: QuestionType;
    prompt: string;
    points: number;
    position: number;
    options: QuizOption[];
};

export type AnswerValue = {
    selected_option_ids: number[];
    answer_text: string;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    links: PaginatedTasks['links'];
};

export type QuizIndexProps = {
    quizzes: Paginated<QuizSummary>;
    filters: {
        search: string;
        status: string;
        assignment_id: number | string;
    };
    assignments: AssignmentOption[];
};

export type QuizDetailProps = {
    quiz: QuizSummary;
    questions: QuizQuestion[];
    assignments: AssignmentOption[];
};

export type QuizPreviewProps = {
    quiz: QuizSummary;
    questions: QuizQuestion[];
};
