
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

import type {
    AcademicYearOption,
    AssignmentFormValues,
    TeacherAssignment,
    TeacherOption,
    CourseOption,
    SchoolClassOption,
} from '@/types/teacher-assignment';

type Props = {
    assignment: TeacherAssignment | null;
    teachers: TeacherOption[];
    courses: CourseOption[];
    classes: SchoolClassOption[];
    academicYears: AcademicYearOption[];
    onClose: () => void;
};

function getAcademicYearLabel(year: AcademicYearOption) {
    return year.semester
        ? `${year.name} (${year.semester})`
        : year.name;
}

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
            onSuccess: onClose,
        });
    }

    return (
        <AdminDialog
            title={
                assignment
                    ? 'Ubah penugasan Guru'
                    : 'Tambah penugasan Guru'
            }
            description="Tentukan Guru pengampu, mata pelajaran, kelas, dan tahun ajaran."
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="assignment-teacher">
                        Guru pengampu
                    </Label>

                    <Select
                        value={form.data.teacher_id.toString()}
                        onValueChange={(value) =>
                            form.setData('teacher_id', Number(value))
                        }
                        required
                    >
                        <SelectTrigger
                            id="assignment-teacher"
                            className="w-full"
                            aria-invalid={Boolean(form.errors.teacher_id)}
                        >
                            <SelectValue placeholder="Pilih Guru" />
                        </SelectTrigger>

                        <SelectContent>
                            {teachers.map((teacher) => (
                                <SelectItem
                                    key={teacher.id}
                                    value={teacher.id.toString()}
                                >
                                    {teacher.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <InputError message={form.errors.teacher_id} />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="assignment-course">
                        Mata pelajaran
                    </Label>

                    <Select
                        value={form.data.course_id.toString()}
                        onValueChange={(value) =>
                            form.setData('course_id', Number(value))
                        }
                        required
                    >
                        <SelectTrigger
                            id="assignment-course"
                            className="w-full"
                            aria-invalid={Boolean(form.errors.course_id)}
                        >
                            <SelectValue placeholder="Pilih mata pelajaran" />
                        </SelectTrigger>

                        <SelectContent>
                            {courses.map((course) => (
                                <SelectItem
                                    key={course.id}
                                    value={course.id.toString()}
                                >
                                    {course.name} ({course.code})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <InputError message={form.errors.course_id} />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="assignment-class">
                        Kelas
                    </Label>

                    <Select
                        value={form.data.class_id.toString()}
                        onValueChange={(value) =>
                            form.setData('class_id', Number(value))
                        }
                        required
                    >
                        <SelectTrigger
                            id="assignment-class"
                            className="w-full"
                            aria-invalid={Boolean(form.errors.class_id)}
                        >
                            <SelectValue placeholder="Pilih kelas" />
                        </SelectTrigger>

                        <SelectContent>
                            {classes.map((schoolClass) => (
                                <SelectItem
                                    key={schoolClass.id}
                                    value={schoolClass.id.toString()}
                                >
                                    {schoolClass.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <InputError message={form.errors.class_id} />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="assignment-academic-year">
                        Tahun ajaran
                    </Label>

                    <Select
                        value={form.data.academic_year_id.toString()}
                        onValueChange={(value) =>
                            form.setData(
                                'academic_year_id',
                                Number(value),
                            )
                        }
                        required
                    >
                        <SelectTrigger
                            id="assignment-academic-year"
                            className="w-full"
                            aria-invalid={Boolean(
                                form.errors.academic_year_id,
                            )}
                        >
                            <SelectValue placeholder="Pilih tahun ajaran" />
                        </SelectTrigger>

                        <SelectContent>
                            {academicYears.map((year) => (
                                <SelectItem
                                    key={year.id}
                                    value={year.id.toString()}
                                >
                                    {getAcademicYearLabel(year)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <InputError message={form.errors.academic_year_id} />
                </div>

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
