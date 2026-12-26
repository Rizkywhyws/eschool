export type Course = {
    id: number;
    code: string;
    name: string;
};

export type PaginatedCourse = {
    data: Course[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};
