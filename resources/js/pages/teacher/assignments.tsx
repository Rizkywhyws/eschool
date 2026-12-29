import { router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { TeacherPage } from '@/components/teacher/teacher-page';
import { TaskFilters } from '@/components/teacher/tasks/task-filters';
import { TaskFormDialog } from '@/components/teacher/tasks/task-form-dialog';
import { TaskTable } from '@/components/teacher/tasks/task-table';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import type {
    Task,
    TaskFilters as TaskFilterValues,
    TaskIndexProps,
} from '@/types/task';

export default function TeacherAssignments() {
    const { tasks, assignments, filters } = usePage<TaskIndexProps>().props;
    const [dialogTask, setDialogTask] = useState<Task | null | undefined>(
        undefined,
    );
    const [search, setSearch] = useState(filters.search);

    function applyFilters(next: Partial<TaskFilterValues> = {}) {
        router.get(
            '/guru/assignments',
            { ...filters, search, ...next },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function resetFilters() {
        setSearch('');
        router.get(
            '/guru/assignments',
            { search: '', status: '', assignment_id: '' },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function removeTask(task: Task) {
        confirmAction({
            title: 'Hapus Tugas?',
            description: `Tugas "${task.title}" akan dihapus. Tugas dengan pengumpulan tidak dapat dihapus agar riwayat Murid tetap tersimpan.`,
            confirmText: 'Ya, Hapus',
            tone: 'danger',
            icon: Trash2,
            success: {
                title: 'Tugas Dihapus',
                description: 'Tugas berhasil dihapus.',
                tone: 'danger',
            },
            onConfirm: (callbacks) =>
                router.delete(`/guru/assignments/${task.id}`, callbacks),
        });
    }

    function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        applyFilters({ search });
    }

    return (
        <TeacherPage
            title="Tugas"
            description="Kelola tugas, tenggat, pengumpulan, dan penilaian untuk kelas yang Anda ampu."
            actions={
                <Button
                    type="button"
                    onClick={() => setDialogTask(null)}
                    disabled={assignments.length === 0}
                >
                    <Plus className="size-4" />
                    Tambah Tugas
                </Button>
            }
        >
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <header className="border-b border-slate-100 p-5 md:px-6">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Daftar Tugas
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Tugas berdasarkan penugasan kelas dan mata pelajaran
                        Anda.
                    </p>
                </header>

                <TaskFilters
                    assignments={assignments}
                    filters={filters}
                    search={search}
                    onSearchChange={setSearch}
                    onSearchSubmit={handleSearchSubmit}
                    onFilterChange={applyFilters}
                />

                <TaskTable
                    tasks={tasks}
                    filters={filters}
                    hasAssignments={assignments.length > 0}
                    onCreate={() => setDialogTask(null)}
                    onEdit={setDialogTask}
                    onDelete={removeTask}
                    onResetFilters={resetFilters}
                />
            </section>

            {dialogTask !== undefined && (
                <TaskFormDialog
                    task={dialogTask}
                    assignments={assignments}
                    onClose={() => setDialogTask(undefined)}
                />
            )}
        </TeacherPage>
    );
}

TeacherAssignments.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Tugas', href: '/guru/assignments' },
    ],
};
