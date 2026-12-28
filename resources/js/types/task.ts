export type AssignmentOption = {
    id: number;
    label: string;
};

export type TaskStatus = 'draft' | 'published';

export type SubmissionMode = 'text' | 'file' | 'both';

export type TaskAttachment = {
    label: string;
    url: string;
};

export type Task = {
    id: number;
    title: string;
    instructions: string;
    due_at: string;
    due_at_label: string;
    attachments: TaskAttachment[];
    submission_mode: SubmissionMode;
    status: TaskStatus;
    created_at: string;
    submissions_count: number;
    assignment: {
        id: number;
        class_name: string;
        course_name: string;
        academic_year: string;
    };
};

export type TaskFilters = {
    search: string;
    status: string;
    assignment_id: number | '';
};

export type PaginatedTasks = {
    data: Task[];
    current_page: number;
    last_page: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    total: number;
};

export type TaskIndexProps = {
    tasks: PaginatedTasks;
    filters: TaskFilters;
    assignments: AssignmentOption[];
};

export type StudentTaskRow = {
    id: number;
    name: string;
    nis: string | null;
    submission: {
        id: number;
        version: number;
        submitted_at: string;
        is_late: boolean;
        grading_status: 'ungraded' | 'graded';
        publication_status: 'draft' | 'published';
        score: string | null;
        detail_url: string;
    } | null;
};

export type TaskDetailProps = {
    task: Task;
    students: {
        data: StudentTaskRow[];
        current_page: number;
        last_page: number;
        links: TaskIndexProps['tasks']['links'];
        total: number;
    };
    assignments: AssignmentOption[];
};

export type GradeHistoryItem = {
    id: number;
    teacher: string;
    score: string | null;
    feedback: string | null;
    grading_status: string;
    publication_status: string;
    changed_at: string;
};

export type TaskSubmissionDetailProps = {
    task: Task;
    submission: {
        id: number;
        version: number;
        answer_text: string | null;
        attachments: TaskAttachment[];
        submitted_at: string;
        is_late: boolean;
        grading_status: 'ungraded' | 'graded';
        publication_status: 'draft' | 'published';
        score: string | null;
        feedback: string | null;
        student: {
            id: number;
            name: string;
        };
        versions: {
            version: number;
            is_current: boolean;
            url: string;
        }[];
        history: GradeHistoryItem[];
    };
};
