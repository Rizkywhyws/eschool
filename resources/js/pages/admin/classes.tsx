import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AdminPage } from '@/components/admin/admin-page';
import { ALL, ClassFilters } from '@/components/admin/classes/class-filters';
import type { ClassFilterValues } from '@/components/admin/classes/class-filters';
import { ClassFormDialog } from '@/components/admin/classes/class-form-dialog';
import { ClassRosterDialog } from '@/components/admin/classes/class-roster-dialog';
import { ClassTable } from '@/components/admin/classes/class-table';
import type { ClassAction } from '@/components/admin/classes/class-table';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { panel } from '@/components/admin/panel';
import { cn } from '@/lib/utils';
import type {
    AcademicYearOption,
    SchoolClass,
    Teacher,
} from '@/types/school-class';
type Props = {
    classes?: SchoolClass[];
    academicYears?: AcademicYearOption[];
    teachers?: Teacher[];
    storeUrl?: string | null;
};
type ActiveDialog =
    | { type: 'create' }
    | { type: 'edit' | 'roster'; id: number }
    | null;
const INITIAL_FILTERS: ClassFilterValues = {
    search: '',
    level: ALL,
    year: ALL,
};
function confirmDeleteClass({ name, destroy_url }: SchoolClass) {
    if (!destroy_url) return;
    confirmAction({
        title: 'Hapus Kelas?',
        description: `Kelas ${name} akan dihapus.`,
        confirmText: 'Ya, Hapus',
        success: {
            title: 'Kelas Dihapus!',
            description: `Kelas ${name} telah dihapus.`,
            tone: 'danger',
        },
        onConfirm: (callbacks) => router.delete(destroy_url, callbacks),
    });
}
export default function AdminClasses({
    classes = [],
    academicYears = [],
    teachers,
    storeUrl,
}: Props) {
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [dialog, setDialog] = useState<ActiveDialog>(null);
    const closeDialog = () => setDialog(null);
    const activeClass =
        dialog && dialog.type !== 'create'
            ? classes.find((schoolClass) => schoolClass.id === dialog.id)
            : undefined;
    const academicYearNames = academicYears
        .map((year) => year.name)
        .sort()
        .reverse();
    const keyword = filters.search.trim().toLowerCase();
    const filteredClasses = classes.filter(
        (schoolClass) =>
            (filters.level === ALL || schoolClass.level === filters.level) &&
            (filters.year === ALL ||
                schoolClass.academic_year === filters.year) &&
            [schoolClass.name, schoolClass.homeroom_teacher?.name ?? ''].some(
                (text) => text.toLowerCase().includes(keyword),
            ),
    );
    function handleAction(type: ClassAction, schoolClass: SchoolClass) {
        if (type === 'delete') {
            confirmDeleteClass(schoolClass);
        } else {
            setDialog({ type, id: schoolClass.id });
        }
    }
    return (
        <>
            <AdminPage
                title="Manajemen Kelas"
                titleWeight="bold"
                description="Atur rombongan belajar, tingkat kelas, tahun ajaran, dan daftar murid per kelas."
                headerVariant="plain"
                actions={
                    <Button
                        onClick={() => setDialog({ type: 'create' })}
                        disabled={
                            !academicYears.some(
                                (year) => year.status !== 'completed',
                            )
                        }
                    >
                        <Plus />
                        Tambah Kelas
                    </Button>
                }
            >
                <section className={cn(panel, 'overflow-hidden bg-white')}>
                    <header className="px-5 py-4">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Daftar Kelas
                        </h2>
                    </header>
                    <ClassFilters
                        values={filters}
                        academicYears={academicYearNames}
                        onChange={setFilters}
                    />
                    <ClassTable
                        classes={filteredClasses}
                        hasAnyClass={classes.length > 0}
                        onAction={handleAction}
                    />
                    <footer className="border-t border-slate-200 px-5 py-3.5">
                        <p className="text-xs text-slate-500 tabular-nums">
                            Menampilkan {filteredClasses.length} dari{' '}
                            {classes.length} kelas
                        </p>
                    </footer>
                </section>
            </AdminPage>
            {(dialog?.type === 'create' ||
                (dialog?.type === 'edit' && activeClass)) && (
                <ClassFormDialog
                    schoolClass={activeClass ?? null}
                    storeUrl={storeUrl}
                    teachers={teachers}
                    academicYears={academicYears}
                    onClose={closeDialog}
                />
            )}
            {dialog?.type === 'roster' && activeClass && (
                <ClassRosterDialog
                    schoolClass={activeClass}
                    onClose={closeDialog}
                />
            )}
        </>
    );
}
AdminClasses.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Manajemen Kelas', href: '/admin/classes' },
    ],
};
