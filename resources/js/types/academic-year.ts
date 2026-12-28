import type { AcademicYearStatus } from '@/types/school-class';
export type AcademicYearRecord = {
    id: number;
    name: string;
    start_date: string | null;
    end_date: string | null;
    status: AcademicYearStatus;
    classes_count: number;
};
export const ACADEMIC_YEAR_STATUSES = [
    'upcoming',
    'active',
    'completed',
] as const;
export const ACADEMIC_YEAR_STATUS_LABELS: Record<
    AcademicYearRecord['status'],
    string
> = {
    upcoming: 'Akan Datang',
    active: 'Aktif',
    completed: 'Selesai',
};
