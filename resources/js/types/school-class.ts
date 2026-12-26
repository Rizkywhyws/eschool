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
    remove_url?: string;
};

export type StudentOption = {
    id: number;
    name: string;
    identifier: string | null;
    placed_years: string[];
};

export type SchoolClass = {
    id: number;
    name: string;
    level: ClassLevel;
    academic_year: string;
    homeroom_teacher?: Teacher | null;
    students_count?: number | null;
    students?: ClassStudent[];
    members_url?: string | null;
    update_url?: string | null;
    destroy_url?: string | null;
};
