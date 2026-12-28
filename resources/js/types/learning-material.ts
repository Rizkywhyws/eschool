export type AssignmentOption = {
    id: number;
    label: string;
};

export type MaterialStatus = 'draft' | 'published';

export type Material = {
    id: number;
    title: string;
    description: string;
    video_url: string | null;
    has_pdf: boolean;
    status: MaterialStatus;
    updated_at: string;
    assignment: {
        id: number;
        class_name: string;
        course_name: string;
        academic_year: string;
    };
};

export type MaterialFilters = {
    search: string;
    status: string;
    assignment_id: number | '';
};

export type PaginatedMaterials = {
    data: Material[];
    current_page: number;
    last_page: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
};

export type TeacherMaterialsProps = {
    materials: PaginatedMaterials;
    assignments: AssignmentOption[];
    filters: MaterialFilters;
};

export type MaterialDetailProps = {
    material: Material;
    fileUrl: string | null;
};
