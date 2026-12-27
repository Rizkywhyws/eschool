export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export type AssignmentOption = {
    id: number;
    class_id: number;
    class_name: string;
    academic_year: string;
    course_id: number;
    course_name: string;
    teacher_id: number;
    teacher_name: string;
};

export type Schedule = {
    id: number;
    day: number;
    start_time: string;
    end_time: string;
    room: string | null;
    assignment: AssignmentOption;
};

export type PaginatedSchedules = {
    data: Schedule[];
    current_page: number;
    last_page: number;
    total: number;
};

export type ScheduleFilterValues = {
    search: string;
    class_id: string;
    teacher_id: string;
    course_id: string;
    day: string;
};
