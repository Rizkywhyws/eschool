import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { showSuccess } from '@/lib/success';
import type {
    AcademicYearOption,
    AssignmentFormValues,
    CourseOption,
    SchoolClassOption,
    TeacherAssignment,
    TeacherOption,
} from '@/types/teacher-assignment';

type Props = {
    assignment: TeacherAssignment | null;
    teachers: TeacherOption[];
    courses: CourseOption[];
    classes: SchoolClassOption[];
    academicYears: AcademicYearOption[];
    onClose: () => void;
};

export function AssignmentFormDialog({
    assignment,
    teachers,
    courses,
    classes,
    academicYears,
    onClose,
}: Props) {
    const form = useForm<AssignmentFormValues>({
        teacher_id: assignment?.teacher.id ?? '',
        course_id: assignment?.course.id ?? '',
        class_id: assignment?.school_class.id ?? '',
        academic_year_id: assignment?.academic_year.id ?? '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const url = assignment
            ? `/admin/assignments/${assignment.id}`
            : '/admin/assignments';

        form.submit(assignment ? 'put' : 'post', url, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                showSuccess({
                    title: assignment
                        ? 'Perubahan Disimpan!'
                        : 'Penugasan Ditambahkan!',
                    description: 'Data penugasan guru berhasil disimpan.',
                });
            },
        });
    }

    const fields = [
        {
            key: 'teacher_id',
            label: 'Guru pengampu',
            options: teachers.map((t) => ({ id: t.id, text: t.name })),
        },
        {
            key: 'course_id',
            label: 'Mata pelajaran',
            options: courses.map((c) => ({
                id: c.id,
                text: `${c.name} (${c.code})`,
            })),
        },
        {
            key: 'academic_year_id',
            label: 'Tahun ajaran',
            options: academicYears.map((y) => ({ id: y.id, text: y.name })),
        },
        {
            key: 'class_id',
            label: 'Kelas',
            options: classes
                .filter(
                    (c) => c.academic_year_id === form.data.academic_year_id,
                )
                .map((c) => ({ id: c.id, text: c.name })),
        },
    ] as const;

    function handleChange(key: keyof AssignmentFormValues, value: number) {
        // Ganti tahun ajaran berarti kelas harus dipilih ulang.
        form.setData({
            ...form.data,
            [key]: value,
            ...(key === 'academic_year_id' && { class_id: '' }),
        });
    }

    return (
        <AdminDialog
            title={assignment ? 'Ubah Penugasan Guru' : 'Tambah Penugasan Guru'}
            description="Tentukan guru, mata pelajaran, tahun ajaran, dan kelas."
            onClose={onClose}
            busy={form.processing}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                {fields.map(({ key, label, options }) => (
                    <div key={key} className="grid gap-1.5">
                        <Label htmlFor={key}>{label}</Label>
                        <Select
                            value={form.data[key].toString()}
                            onValueChange={(value) =>
                                handleChange(key, Number(value))
                            }
                            disabled={
                                key === 'class_id' &&
                                !form.data.academic_year_id
                            }
                            required
                        >
                            <SelectTrigger
                                id={key}
                                className="w-full"
                                aria-invalid={Boolean(form.errors[key])}
                            >
                                <SelectValue
                                    placeholder={`Pilih ${label.toLowerCase()}`}
                                />
                            </SelectTrigger>
                            <SelectContent>
                                {options.map((option) => (
                                    <SelectItem
                                        key={option.id}
                                        value={option.id.toString()}
                                    >
                                        {option.text}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors[key]} />
                    </div>
                ))}

                <DialogFooter className="border-t border-border pt-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={form.processing}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Menyimpan…' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}
