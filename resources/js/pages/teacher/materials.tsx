import { router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { TeacherPage } from '@/components/teacher/teacher-page';
import { MaterialFilters } from '@/components/teacher/materials/material-filters';
import { MaterialFormDialog } from '@/components/teacher/materials/material-form-dialog';
import { MaterialTable } from '@/components/teacher/materials/material-table';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import type {
    Material,
    MaterialFilters as MaterialFilterValues,
    TeacherMaterialsProps,
} from '@/types/learning-material';

export default function TeacherMaterials() {
    const { materials, assignments, filters } =
        usePage<TeacherMaterialsProps>().props;
    const [dialogMaterial, setDialogMaterial] = useState<
        Material | null | undefined
    >(undefined);
    const [search, setSearch] = useState(filters.search);

    function applyFilters(next: Partial<MaterialFilterValues> = {}) {
        router.get(
            '/guru/materials',
            {
                ...filters,
                search,
                ...next,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function resetFilters() {
        setSearch('');

        router.get(
            '/guru/materials',
            {
                search: '',
                status: '',
                assignment_id: '',
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function removeMaterial(material: Material) {
        confirmAction({
            title: 'Hapus Materi?',
            description: `Materi "${material.title}" beserta PDF yang tersimpan akan dihapus.`,
            confirmText: 'Ya, Hapus',
            tone: 'danger',
            icon: Trash2,
            success: {
                title: 'Materi Dihapus',
                description: 'Materi berhasil dihapus.',
                tone: 'danger',
            },
            onConfirm: (callbacks) =>
                router.delete(`/guru/materials/${material.id}`, callbacks),
        });
    }

    function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        applyFilters({ search });
    }

    return (
        <TeacherPage
            title="Materi"
            description="Kelola materi pembelajaran untuk kelas dan mata pelajaran yang Anda ampu."
            actions={
                <Button
                    type="button"
                    onClick={() => setDialogMaterial(null)}
                    disabled={assignments.length === 0}
                >
                    <Plus className="size-4" />
                    Tambah Materi
                </Button>
            }
        >
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <header className="border-b border-slate-100 p-5 md:px-6">
                    <div className="space-y-1">
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Daftar Materi
                        </h2>

                        <p className="text-xs text-slate-500">
                            Materi pembelajaran yang terhubung dengan penugasan
                            Anda.
                        </p>
                    </div>
                </header>

                <MaterialFilters
                    assignments={assignments}
                    filters={filters}
                    search={search}
                    onSearchChange={setSearch}
                    onSearchSubmit={handleSearchSubmit}
                    onFilterChange={applyFilters}
                />

                <MaterialTable
                    materials={materials}
                    filters={filters}
                    hasAssignments={assignments.length > 0}
                    onCreate={() => setDialogMaterial(null)}
                    onEdit={setDialogMaterial}
                    onDelete={removeMaterial}
                    onResetFilters={resetFilters}
                />
            </section>

            {dialogMaterial !== undefined && (
                <MaterialFormDialog
                    material={dialogMaterial}
                    assignments={assignments}
                    onClose={() => setDialogMaterial(undefined)}
                />
            )}
        </TeacherPage>
    );
}

TeacherMaterials.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Materi', href: '/guru/materials' },
    ],
};
