import { usePage } from '@inertiajs/react';

import { MaterialDetailContent } from '@/components/teacher/materials/material-detail-content';
import { TeacherPage } from '@/components/teacher/teacher-page';
import type { MaterialDetailProps } from '@/types/learning-material';

export default function TeacherMaterialDetail() {
    const { material, fileUrl } = usePage<MaterialDetailProps>().props;

    return (
        <TeacherPage
            title={material.title}
            description={`${material.assignment.class_name} · ${material.assignment.course_name} · ${material.assignment.academic_year}`}
        >
            <MaterialDetailContent material={material} fileUrl={fileUrl} />
        </TeacherPage>
    );
}

TeacherMaterialDetail.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Materi', href: '/guru/materials' },
        { title: 'Detail', href: '/guru/materials' },
    ],
};
