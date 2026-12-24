import { Plus, School } from 'lucide-react';
import { useState } from 'react';
import { AdminPage } from '@/components/admin/admin-page';
import { ALL, ClassFilters } from '@/components/admin/classes/class-filters';
import type { ClassFilterValues } from '@/components/admin/classes/class-filters';
import { ClassFormDialog } from '@/components/admin/classes/class-form-dialog';
import { ClassRosterDialog } from '@/components/admin/classes/class-roster-dialog';
import { ClassTable } from '@/components/admin/classes/class-table';
import type { ClassAction } from '@/components/admin/classes/class-table';
import { DeleteClassDialog } from '@/components/admin/classes/delete-class-dialog';
import { Button } from '@/components/ui/button';
import type { SchoolClass, Teacher } from '@/types/school-class';

type Props = {
    classes?: SchoolClass[];
    teachers?: Teacher[];
    storeUrl?: string | null;
};

type ActiveDialog =
    | { type: 'create' }
    | { type: ClassAction; schoolClass: SchoolClass }
    | null;

const INITIAL_FILTERS: ClassFilterValues = {
    search: '',
    level: ALL,
    year: ALL,
};

export default function ClassIndex({
    classes = [],
    teachers,
    storeUrl,
}: Props) {
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [dialog, setDialog] = useState<ActiveDialog>(null);

    const closeDialog = () => setDialog(null);

    const academicYears = [...new Set(classes.map((c) => c.academic_year))]
        .sort()
        .reverse();

    const keyword = filters.search.trim().toLowerCase();

    const filteredClasses = classes.filter(
        (schoolClass) =>
            (filters.level === ALL || schoolClass.level === filters.level) &&
            (filters.year === ALL ||
                schoolClass.academic_year === filters.year) &&
            [
                schoolClass.name,
                schoolClass.homeroom_teacher?.name ?? '',
            ].some((text) => text.toLowerCase().includes(keyword)),
    );

    const isFiltered =
        filters.search !== '' || filters.level !== ALL || filters.year !== ALL;

    return (
        <>
            <AdminPage
                title="Manajemen Kelas"
                description="Atur rombongan belajar, tingkat kelas, tahun ajaran, dan daftar murid per kelas."
                eyebrow="Administrasi Akademik"
                icon={School}
                actions={
                    <Button onClick={() => setDialog({ type: 'create' })}>
                        <Plus />
                        Tambah Kelas
                    </Button>
                }
            >
                <ClassFilters
                    values={filters}
                    academicYears={academicYears}
                    onChange={setFilters}
                />

                <ClassTable
                    classes={filteredClasses}
                    hasAnyClass={classes.length > 0}
                    onAction={(type, schoolClass) =>
                        setDialog({ type, schoolClass })
                    }
                />

                <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-2 shadow-[0_2px_8px_rgba(15,23,42,0.04)] dark:border-border dark:bg-card">
                    <p
                        aria-live="polite"
                        className="text-xs text-muted-foreground tabular-nums"
                    >
                        Menampilkan {filteredClasses.length} dari{' '}
                        {classes.length} kelas
                    </p>

                    {isFiltered && (
                        <Button
                            variant="link"
                            size="sm"
                            onClick={() => setFilters(INITIAL_FILTERS)}
                        >
                            Reset Filter
                        </Button>
                    )}
                </div>
            </AdminPage>

            {(dialog?.type === 'create' || dialog?.type === 'edit') && (
                <ClassFormDialog
                    schoolClass={
                        dialog.type === 'edit' ? dialog.schoolClass : null
                    }
                    storeUrl={storeUrl}
                    teachers={teachers}
                    academicYears={academicYears}
                    onClose={closeDialog}
                />
            )}
            {dialog?.type === 'roster' && (
                <ClassRosterDialog
                    schoolClass={dialog.schoolClass}
                    onClose={closeDialog}
                />
            )}
            {dialog?.type === 'delete' && (
                <DeleteClassDialog
                    schoolClass={dialog.schoolClass}
                    onClose={closeDialog}
                />
            )}
        </>
    );
}

ClassIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Manajemen Kelas', href: '/admin/classes' },
    ],
};