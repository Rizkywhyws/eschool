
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

    const form = useForm<{ student_ids: number[] }>({
        student_ids: [],
    });

    const members = schoolClass.students ?? [];
    const selected = form.data.student_ids;
    const error = Object.values(form.errors)[0] as string | undefined;

    const keyword = search.trim().toLowerCase();

    const available = options.filter(
        (student) =>
            !student.placed_years.includes(schoolClass.academic_year) &&
            `${student.name} ${student.identifier ?? ''}`
                .toLowerCase()
                .includes(keyword),
    );

    function toggle(id: number) {
        form.setData(
            'student_ids',
            selected.includes(id)
                ? selected.filter((studentId) => studentId !== id)
                : [...selected, id],
        );
    }

    function addStudents() {
        if (!schoolClass.members_url || selected.length === 0) {
            return;
        }

        form.post(schoolClass.members_url, {
            preserveScroll: true,
            onSuccess: () => {
                showSuccess({
                    title: 'Murid Ditambahkan!',
                    description: `${selected.length} murid masuk ke ${schoolClass.name}.`,
                });

                form.reset();
                setSearch('');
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
            onConfirm: (callbacks) =>
                router.delete(remove_url, callbacks),
        });
    }

    return (
        <AdminDialog
            title={`Anggota ${schoolClass.name}`}
            description={`Kelas ${schoolClass.level} · ${schoolClass.academic_year} · Wali kelas: ${schoolClass.homeroom_teacher?.name ?? 'Belum ditentukan'}`}
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <div className="max-h-[65vh] space-y-5 overflow-y-auto overscroll-contain pr-1">
                <section className="space-y-3">
                    <header className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-800">
                            Murid Terdaftar
                        </h3>

                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {members.length} murid
                        </span>
                    </header>

                    <ul className="max-h-52 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                        {members.map((student) => (
                            <li
                                key={student.id}
                                className="flex items-center gap-3 px-3 py-2.5"
                            >
                                <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                                    {student.name}
                                </span>

                                {student.identifier && (
                                    <span className="shrink-0 text-xs text-slate-500">
                                        {student.identifier}
                                    </span>
                                )}

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Keluarkan ${student.name}`}
                                    className="size-8 shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                    onClick={() => removeStudent(student)}
                                >
                                    <UserMinus className="size-4" />
                                </Button>
                            </li>
                        ))}

                        {members.length === 0 && (
                            <li className="px-3 py-8 text-center text-sm text-slate-500">
                                Belum ada murid di kelas ini.
                            </li>
                        )}
                    </ul>
                </section>

                <section className="space-y-3 border-t border-slate-100 pt-5">
                    <header className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-800">
                            Tambah Murid
                        </h3>

                        <span className="text-xs text-slate-500 tabular-nums">
                            {selected.length > 0
                                ? `${selected.length} dipilih`
                                : `${available.length} tersedia`}
                        </span>
                    </header>

                    <Input
                        type="search"
                        aria-label="Cari murid"
                        placeholder="Cari nama atau NIS"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <ul className="max-h-52 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                        {available.map((student) => (
                            <li key={student.id}>
                                <label className="flex cursor-pointer items-center gap-3 px-3 py-3 transition-colors hover:bg-slate-50/70">
                                    <input
                                        type="checkbox"
                                        className="size-4 shrink-0 rounded border-slate-300 accent-blue-600"
                                        checked={selected.includes(student.id)}
                                        onChange={() => toggle(student.id)}
                                    />

                                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                                        {student.name}
                                    </span>

                                    {student.identifier && (
                                        <span className="shrink-0 text-xs text-slate-500">
                                            {student.identifier}
                                        </span>
                                    )}
                                </label>
                            </li>
                        ))}

                        {available.length === 0 && (
                            <li className="px-3 py-8 text-center text-sm text-slate-500">
                                Tidak ada murid yang tersedia.
                            </li>
                        )}
                    </ul>

                    <InputError message={error} />

                    <Button
                        className="w-full"
                        onClick={addStudents}
                        disabled={
                            selected.length === 0 ||
                            form.processing ||
                            !schoolClass.members_url
                        }
                    >
                        {form.processing
                            ? 'Menyimpan...'
                            : `Tambahkan ${selected.length} Murid`}
                    </Button>
                </section>
            </div>
        </AdminDialog>
    );
}
