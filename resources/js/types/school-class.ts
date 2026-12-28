export const CLASS_LEVELS = ['X', 'XI', 'XII'] as const;
export type ClassLevel = (typeof CLASS_LEVELS)[number];
export type AcademicYearStatus = 'upcoming' | 'active' | 'completed';
export type AcademicYearOption = {
    id: number;
    name: string;
    status: AcademicYearStatus;
};
export type Teacher = {
    id: number;
    name: string;
};
export type ClassTransferTarget = {
    id: number;
    name: string;
    level: ClassLevel;
};
export type ClassStudent = {
    id: number;
    name: string;
    identifier?: string | null;
    remove_url?: string;
    transfer_url?: string;
};
export type StudentOption = {
    id: number;
    name: string;
    identifier: string | null;
    placed_years: string[];
    major: string | null;
};
export type SchoolClass = {
    id: number;
    name: string;
    level: ClassLevel;
    academic_year_id: number;
    academic_year: string;
    academic_year_status: AcademicYearStatus;
    homeroom_teacher?: Teacher | null;
    students_count?: number | null;
    students?: ClassStudent[];
    transfer_targets?: ClassTransferTarget[];
    members_url?: string | null;
    update_url?: string | null;
    destroy_url?: string | null;
};
