
import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { AdminPage } from '@/components/admin/admin-page';
import { CourseDetailDialog } from '@/components/admin/courses/course-detail-dialog';
import { CourseFilters } from '@/components/admin/courses/course-filters';
import type { CourseFilterValues } from '@/components/admin/courses/course-filters';
import { CourseFormDialog } from '@/components/admin/courses/course-form-dialog';
import { CourseTable } from '@/components/admin/courses/course-table';

import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { panel } from '@/components/admin/panel';
import { cn } from '@/lib/utils';

import type { Course, PaginatedCourse } from '@/types/course';

type Props = {
    courses: PaginatedCourse;
    filters: CourseFilterValues;
};

type ActiveDialog =
    | { type: 'create' }
    | { type: 'detail' | 'edit'; course: Course }
    | null;

function confirmDelete({ id, name }: Course) {
    confirmAction({
        title: 'Hapus Mata Pelajaran?',
        description: `${name} akan dihapus.`,
        confirmText: 'Ya, Hapus',
        success: {
            title: 'Mapel Dihapus!',
            description: `${name} telah dihapus.`,
            tone: 'danger',
        },
        onConfirm: (callbacks) =>
            router.delete(`/admin/courses/${id}`, callbacks),
    });
}

export default function AdminCourses({ courses, filters }: Props) {
    const [values, setValues] = useState(filters);
    const [dialog, setDialog] = useState<ActiveDialog>(null);
    const firstRender = useRef(true);

    const closeDialog = () => setDialog(null);
    const { search, sort } = values;

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const timeout = window.setTimeout(() => {
            router.get(
                '/admin/courses',
                { search: search || undefined, sort },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 350);

        return () => window.clearTimeout(timeout);
    }, [search, sort]);

    function goToPage(page: number) {
        router.get(
            '/admin/courses',
            { page, search: search || undefined, sort },
            { preserveState: true, preserveScroll: true },
        );
    }

    return (
        <>
            <AdminPage
                title="Mata Pelajaran"
                titleWeight='bold'
                description="Kelola daftar mata pelajaran sekolah."
                headerVariant="plain"
                actions={
                    <Button onClick={() => setDialog({ type: 'create' })}>
                        <Plus />
                        Tambah Mapel
                    </Button>
                }
            >
                <section className={cn(panel, 'overflow-hidden bg-white')}>
                    <header className="px-5 py-4">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Daftar Mata Pelajaran
                        </h2>
                    </header>

                    <CourseFilters
                        values={values}
                        onChange={setValues}
                    />

                    <CourseTable
                        courses={courses}
                        onDetail={(course) =>
                            setDialog({ type: 'detail', course })
                        }
                        onEdit={(course) =>
                            setDialog({ type: 'edit', course })
                        }
                        onDelete={confirmDelete}
                        onPageChange={goToPage}
                    />
                </section>
            </AdminPage>

            {(dialog?.type === 'create' || dialog?.type === 'edit') && (
                <CourseFormDialog
                    course={dialog.type === 'edit' ? dialog.course : null}
                    onClose={closeDialog}
                />
            )}

            {dialog?.type === 'detail' && (
                <CourseDetailDialog
                    course={dialog.course}
                    onClose={closeDialog}
                />
            )}
        </>
    );
}

AdminCourses.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Mata Pelajaran', href: '/admin/courses' },
    ],
};
