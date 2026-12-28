import { router } from '@inertiajs/react';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminPage } from '@/components/admin/admin-page';
import { AcademicYearFormDialog } from '@/components/admin/academicYear/academic-year-form-dialog';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { panel } from '@/components/admin/panel';
import { cn } from '@/lib/utils';
import type { AcademicYearRecord } from '@/types/academic-year';
import { ACADEMIC_YEAR_STATUS_LABELS } from '@/types/academic-year';
type Props = {
    academicYears: AcademicYearRecord[];
};
type ActiveDialog =
    | { type: 'create' }
    | { type: 'edit'; academicYear: AcademicYearRecord }
    | null;
const STATUS_STYLES = {
    upcoming: 'bg-blue-50 text-blue-700 ring-blue-600/10',
    active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    completed: 'bg-slate-100 text-slate-600 ring-slate-500/10',
};
function formatDate(value: string | null): string {
    if (!value) return 'Belum diatur';
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));
}
function confirmDelete(academicYear: AcademicYearRecord) {
    confirmAction({
        title: 'Hapus Tahun Ajaran?',
        description: `Tahun Ajaran ${academicYear.name} akan dihapus. Tindakan ini tidak dapat dilakukan jika masih terdapat riwayat akademik.`,
        confirmText: 'Ya, Hapus',
        success: {
            title: 'Tahun Ajaran Dihapus!',
            description: `Tahun Ajaran ${academicYear.name} telah dihapus.`,
            tone: 'danger',
        },
        onConfirm: (callbacks) =>
            router.delete(`/admin/academicYear/${academicYear.id}`, callbacks),
    });
}
export default function AdminAcademicYears({ academicYears }: Props) {
    const [dialog, setDialog] = useState<ActiveDialog>(null);
    const closeDialog = () => setDialog(null);
    return (
        <>
            <AdminPage
                title="Tahun Ajaran"
                titleWeight="bold"
                description="Kelola periode akademik yang digunakan dalam kegiatan pembelajaran sekolah."
                headerVariant="plain"
                actions={
                    <Button onClick={() => setDialog({ type: 'create' })}>
                        <Plus />
                        Tambah Tahun Ajaran
                    </Button>
                }
            >
                <section className={cn(panel, 'overflow-hidden bg-white')}>
                    <header className="flex items-center justify-between px-5 py-4">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-slate-900">
                                Daftar Tahun Ajaran
                            </h2>
                        </div>
                    </header>
                    {academicYears.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <span className="mb-3 flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                <CalendarDays className="size-6" />
                            </span>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Belum ada Tahun Ajaran
                            </h3>
                            <p className="mt-1 max-w-sm text-sm text-slate-500">
                                Tambahkan Tahun Ajaran terlebih dahulu sebelum
                                membuat Kelas.
                            </p>
                            <Button
                                className="mt-4"
                                onClick={() => setDialog({ type: 'create' })}
                            >
                                <Plus />
                                Tambah Tahun Ajaran
                            </Button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-y border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">
                                            Tahun Ajaran
                                        </th>
                                        <th className="px-5 py-3">Periode</th>
                                        <th className="px-5 py-3 text-center">
                                            Jumlah Kelas
                                        </th>
                                        <th className="px-5 py-3">Status</th>
                                        <th className="px-5 py-3 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {academicYears.map((year) => (
                                        <tr
                                            key={year.id}
                                            className="transition-colors hover:bg-slate-50/70"
                                        >
                                            <td className="px-5 py-4">
                                                <span className="font-semibold text-slate-900">
                                                    {year.name}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="text-sm text-slate-700">
                                                    {formatDate(
                                                        year.start_date,
                                                    )}
                                                </div>
                                                <div className="mt-0.5 text-xs text-slate-500">
                                                    sampai{' '}
                                                    {formatDate(year.end_date)}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center text-slate-700 tabular-nums">
                                                {year.classes_count}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                                                        STATUS_STYLES[
                                                            year.status
                                                        ],
                                                    )}
                                                >
                                                    {
                                                        ACADEMIC_YEAR_STATUS_LABELS[
                                                            year.status
                                                        ]
                                                    }
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Ubah Tahun Ajaran ${year.name}`}
                                                        onClick={() =>
                                                            setDialog({
                                                                type: 'edit',
                                                                academicYear:
                                                                    year,
                                                            })
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Hapus Tahun Ajaran ${year.name}`}
                                                        disabled={
                                                            year.status ===
                                                                'active' ||
                                                            year.classes_count >
                                                                0
                                                        }
                                                        onClick={() =>
                                                            confirmDelete(year)
                                                        }
                                                    >
                                                        <Trash2 className="size-4 text-rose-600" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {academicYears.length > 0 && (
                        <footer className="border-t border-slate-200 px-5 py-3.5">
                            <p className="text-xs text-slate-500">
                                Tahun Ajaran yang sudah memiliki riwayat
                                akademik tidak dapat dihapus.
                            </p>
                        </footer>
                    )}
                </section>
            </AdminPage>
            {dialog && (
                <AcademicYearFormDialog
                    academicYear={
                        dialog.type === 'edit' ? dialog.academicYear : null
                    }
                    onClose={closeDialog}
                />
            )}
        </>
    );
}
AdminAcademicYears.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Tahun Ajaran', href: '/admin/academicYear' },
    ],
};
