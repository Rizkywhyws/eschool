
import { router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { AdminPage } from '@/components/admin/admin-page';
import { AssignmentDetailDialog } from '@/components/admin/assignments/assignment-detail-dialog';
import { AssignmentFilters } from '@/components/admin/assignments/assignment-filters';
import { AssignmentFormDialog } from '@/components/admin/assignments/assignment-form-dialog';
import { AssignmentTable } from '@/components/admin/assignments/assignment-table';

import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { panel } from '@/components/admin/panel';
import { cn } from '@/lib/utils';

import type {
    AcademicYearOption,
    AssignmentFilterValues,
    CourseOption,
    PaginatedAssignments,
    SchoolClassOption,
    TeacherAssignment,
    TeacherOption,
} from '@/types/teacher-assignment';

type PageProps = {
    assignments: PaginatedAssignments;
    teachers: TeacherOption[];
    courses: CourseOption[];
    classes: SchoolClassOption[];
    academicYears: AcademicYearOption[];
    filters?: {
        search?: string | null;
        academic_year_id?: string | number | null;
        level?: string | null;
    };
    flash?: {
        success?: string;
    };
    errors?: {
        assignment?: string;
    };
};

type ActiveDialog =
    | { type: 'create' }
    | { type: 'edit' | 'detail'; assignment: TeacherAssignment }
    | null;

const INDEX_URL = '/admin/assignments';

function getFilterQuery(filters: AssignmentFilterValues) {
    return {
        search: filters.search || undefined,
        academic_year_id:
            filters.academicYearId !== 'all'
                ? filters.academicYearId
                : undefined,
        level: filters.level !== 'all' ? filters.level : undefined,
    };
}

export default function AdminAssignments() {
    const {
        assignments,
        teachers,
        courses,
        classes,
        academicYears,
        filters: queryFilters,
        flash,
        errors,
    } = usePage<PageProps>().props;

    const [filterValues, setFilterValues] = useState<AssignmentFilterValues>({
        search: queryFilters?.search ?? '',
        academicYearId: queryFilters?.academic_year_id
            ? String(queryFilters.academic_year_id)
            : 'all',
        level: queryFilters?.level ?? 'all',
    });

    const [dialog, setDialog] = useState<ActiveDialog>(null);

    const isFirstRender = useRef(true);

    const levels = Array.from(
        new Set(
            classes.map((schoolClass) => schoolClass.level).filter(Boolean),
        ),
    ).sort();

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timeout = window.setTimeout(() => {
            router.get(INDEX_URL, getFilterQuery(filterValues), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [filterValues]);

    function handlePageChange(page: number) {
        router.get(
            INDEX_URL,
            {
                ...getFilterQuery(filterValues),
                page,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    }

    function handleDelete(assignment: TeacherAssignment) {
        confirmAction({
            title: 'Hapus Penugasan Guru?',
            description: `Penugasan ${assignment.teacher.name} untuk ${assignment.course.name} di kelas ${assignment.school_class.name} akan dihapus.`,
            confirmText: 'Ya, Hapus',
            icon: Trash2,
            success: {
                title: 'Penugasan Dihapus!',
                description: 'Data penugasan Guru berhasil dihapus.',
                tone: 'danger',
            },
            onConfirm: (callbacks) =>
                router.delete(`${INDEX_URL}/${assignment.id}`, callbacks),
        });
    }

    const selectedAssignment =
        dialog?.type === 'edit' || dialog?.type === 'detail'
            ? dialog.assignment
            : null;

    return (
        <>
            <AdminPage
                title="Penugasan Guru"
                titleWeight='bold'
                description="Tetapkan guru pengampu untuk setiap mata pelajaran dan kelas pada tahun ajaran berjalan."
                headerVariant="plain"
                actions={
                    <Button onClick={() => setDialog({ type: 'create' })}>
                        <Plus />
                        Tambah Penugasan
                    </Button>
                }
            >
                {flash?.success && (
                    <p
                        role="status"
                        className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-700"
                    >
                        {flash.success}
                    </p>
                )}

                {errors?.assignment && (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-700"
                    >
                        {errors.assignment}
                    </p>
                )}

                <section className={cn(panel, 'overflow-hidden bg-white')}>
                    <header className="px-5 py-4">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Daftar Penugasan Guru
                        </h2>
                    </header>

                    <AssignmentFilters
                        values={filterValues}
                        academicYears={academicYears}
                        levels={levels}
                        onChange={setFilterValues}
                    />

                    <AssignmentTable
                        assignments={assignments}
                        onDetail={(assignment) =>
                            setDialog({ type: 'detail', assignment })
                        }
                        onEdit={(assignment) =>
                            setDialog({ type: 'edit', assignment })
                        }
                        onDelete={handleDelete}
                        onPageChange={handlePageChange}
                    />
                </section>
            </AdminPage>

            {(dialog?.type === 'create' ||
                (dialog?.type === 'edit' && selectedAssignment)) && (
                <AssignmentFormDialog
                    assignment={
                        dialog.type === 'edit' ? dialog.assignment : null
                    }
                    teachers={teachers}
                    courses={courses}
                    classes={classes}
                    academicYears={academicYears}
                    onClose={() => setDialog(null)}
                />
            )}

            <AssignmentDetailDialog
                assignment={
                    dialog?.type === 'detail' ? selectedAssignment : null
                }
                onClose={() => setDialog(null)}
            />
        </>
    );
}

AdminAssignments.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        {
            title: 'Penugasan Guru',
            href: '/admin/assignments',
        },
    ],
};
