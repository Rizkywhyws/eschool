export type TeacherOption = {
    id: number;
    name: string;
};

export type CourseOption = {
    id: number;
    code: string;
    name: string;
};

export type SchoolClassOption = {
    id: number;
    name: string;
    level: string;
    academic_year_id: number;
};

export type AcademicYearOption = {
    id: number;
    name: string;
    semester?: string | null;
};

export type TeacherAssignment = {
    id: number;
    teacher: TeacherOption;
    course: CourseOption;
    school_class: SchoolClassOption;
    academic_year: AcademicYearOption;
};

export type PaginatedAssignments = {
    data: TeacherAssignment[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

export type AssignmentFilterValues = {
    search: string;
    academicYearId: string;
    level: string;
};

export type AssignmentFormValues = {
    teacher_id: number | '';
    course_id: number | '';
    class_id: number | '';
    academic_year_id: number | '';
};
