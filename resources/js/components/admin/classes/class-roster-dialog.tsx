import { router, useForm } from '@inertiajs/react';
import { UserMinus } from 'lucide-react';
import { useState } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { confirmAction } from '@/lib/confirm';
import { showSuccess } from '@/lib/success';
import type {
    ClassStudent,
    SchoolClass,
    StudentOption,
} from '@/types/school-class';

type Props = {
    schoolClass: SchoolClass;
    options: StudentOption[];
    onClose: () => void;
};

export function ClassRosterDialog({ schoolClass, options, onClose }: Props) {
    const [search, setSearch] = useState('');
    const form = useForm<{ student_ids: number[] }>({ student_ids: [] });
    const members = schoolClass.students ?? [];
    const selected = form.data.student_ids;
    const error = Object.values(form.errors)[0] as string | undefined;

    const keyword = search.trim().toLowerCase();
    const available = options.filter(
        (s) =>
            !s.placed_years.includes(schoolClass.academic_year) &&
            `${s.name} ${s.identifier ?? ''}`.toLowerCase().includes(keyword),
    );

    function toggle(id: number) {
        form.setData(
            'student_ids',
            selected.includes(id)
                ? selected.filter((i) => i !== id)
                : [...selected, id],
        );
    }

    function addStudents() {
        if (!schoolClass.members_url) {
            return;
        }

        form.post(schoolClass.members_url, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                showSuccess({
                    title: 'Murid Ditambahkan!',
                    description: `${selected.length} murid masuk ke ${schoolClass.name}.`,
                });
            },
        });
    }

    function removeStudent({ name, remove_url }: ClassStudent) {
        if (!remove_url) {
            return;
        }

        confirmAction({
            title: 'Keluarkan Murid?',
            description: `${name} akan dikeluarkan dari ${schoolClass.name}. Riwayatnya tetap disimpan.`,
            confirmText: 'Ya, Keluarkan',
            icon: UserMinus,
            success: {
                title: 'Murid Dikeluarkan!',
                description: `${name} tidak lagi berada di kelas ini.`,
                tone: 'danger',
            },
            onConfirm: (callbacks) => router.delete(remove_url, callbacks),
        });
    }

    return (
        <AdminDialog
            title={`Anggota ${schoolClass.name}`}
            description={`Tingkat ${schoolClass.level}, ${schoolClass.academic_year}. Wali: ${schoolClass.homeroom_teacher?.name ?? 'belum ditentukan'}`}
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <section className="space-y-2">
                <h3 className="text-sm font-semibold">
                    Terdaftar ({members.length})
                </h3>
                <ul className="max-h-48 divide-y divide-border overflow-y-auto rounded-xl border border-border text-sm">
                    {members.map((student) => (
                        <li
                            key={student.id}
                            className="flex items-center gap-3 px-3 py-1.5"
                        >
                            <span className="flex-1">{student.name}</span>
                            <span className="text-xs text-muted-foreground">
                                {student.identifier}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Keluarkan ${student.name}`}
                                className="text-destructive"
                                onClick={() => removeStudent(student)}
                            >
                                <UserMinus />
                            </Button>
                        </li>
                    ))}
                    {members.length === 0 && (
                        <li className="px-3 py-4 text-center text-muted-foreground">
                            Belum ada murid.
                        </li>
                    )}
                </ul>
            </section>

            <section className="space-y-2">
                <h3 className="text-sm font-semibold">Tambah murid</h3>
                <Input
                    type="search"
                    aria-label="Cari murid"
                    placeholder="Cari nama atau NIS"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <ul className="max-h-48 divide-y divide-border overflow-y-auto rounded-xl border border-border text-sm">
                    {available.map((student) => (
                        <li key={student.id}>
                            <label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/50">
                                <input
                                    type="checkbox"
                                    className="size-4 accent-blue-600"
                                    checked={selected.includes(student.id)}
                                    onChange={() => toggle(student.id)}
                                />
                                <span className="flex-1">{student.name}</span>
                                <span className="text-xs text-muted-foreground">
                                    {student.identifier}
                                </span>
                            </label>
                        </li>
                    ))}
                    {available.length === 0 && (
                        <li className="px-3 py-4 text-center text-muted-foreground">
                            Tidak ada murid yang tersedia.
                        </li>
                    )}
                </ul>
                <InputError message={error} />
                <Button
                    className="w-full"
                    onClick={addStudents}
                    disabled={selected.length === 0 || form.processing}
                >
                    {form.processing
                        ? 'Menyimpan…'
                        : `Tambahkan ${selected.length} Murid`}
                </Button>
            </section>
        </AdminDialog>
    );
}
