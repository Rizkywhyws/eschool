import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import { TaskDetailPanel } from '@/components/teacher/tasks/task-detail-panel';
import { TaskSubmissionTable } from '@/components/teacher/tasks/task-submission-table';
import { TeacherPage } from '@/components/teacher/teacher-page';
import { Button } from '@/components/ui/button';
import type { TaskDetailProps } from '@/types/task';

export default function TeacherAssignmentDetail() {
    const { task, students } = usePage<TaskDetailProps>().props;

    return (
        <TeacherPage
            title={task.title}
            description={`${task.assignment.class_name} · ${task.assignment.course_name} · ${task.assignment.academic_year}`}
            actions={
                <Button variant="outline" asChild>
                    <Link href="/guru/assignments">
                        <ArrowLeft /> Kembali ke Tugas
                    </Link>
                </Button>
            }
        >
            <TaskDetailPanel task={task} />
            <TaskSubmissionTable students={students} />
        </TeacherPage>
    );
}

TeacherAssignmentDetail.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Tugas', href: '/guru/assignments' },
        { title: 'Detail', href: '/guru/assignments' },
    ],
};
