export const CLASS_LEVELS = ['X', 'XI', 'XII'] as const;

export type ClassLevel = (typeof CLASS_LEVELS)[number];

export type Teacher = {
    id: number;
    name: string;
};

export type ClassStudent = {
    id: number;
    name: string;
    identifier?: string | null;
};

export type SchoolClass = {
    id: number;
    name: string;
    level: ClassLevel;
    academic_year: string;
    homeroom_teacher?: Teacher | null;
    students_count?: number | null;

    students?: ClassStudent[];
    update_url?: string | null;
    destroy_url?: string | null;
};