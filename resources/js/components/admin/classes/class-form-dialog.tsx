import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { CLASS_LEVELS } from '@/types/school-class';
import type {
    AcademicYearOption,
    ClassLevel,
    SchoolClass,
    Teacher,
} from '@/types/school-class';
const NO_TEACHER = 'none';
type ClassFormData = {
    name: string;
    level: ClassLevel | '';
    academic_year_id: number | null;
    homeroom_teacher_id: number | null;
};
type Props = {
    schoolClass: SchoolClass | null;
    storeUrl?: string | null;
    teachers?: Teacher[];
    academicYears: AcademicYearOption[];
    onClose: () => void;
};
const STATUS_LABELS = {
    upcoming: 'Akan datang',
    active: 'Aktif',
    completed: 'Selesai',
} satisfies Record<AcademicYearOption['status'], string>;
export function ClassFormDialog({
    schoolClass,
    storeUrl,
    teachers,
    academicYears,
    onClose,
}: Props) {
    const url = schoolClass ? schoolClass.update_url : storeUrl;
    const availableAcademicYears = academicYears.filter(
        (year) =>
            year.status !== 'completed' ||
            year.id === schoolClass?.academic_year_id,
    );
    const defaultAcademicYear = schoolClass
        ? academicYears.find((year) => year.id === schoolClass.academic_year_id)
        : (academicYears.find((year) => year.status === 'active') ??
          academicYears.find((year) => year.status === 'upcoming'));
    const form = useForm<ClassFormData>({
        name: schoolClass?.name ?? '',
        level: schoolClass?.level ?? '',
        academic_year_id: defaultAcademicYear?.id ?? null,
        homeroom_teacher_id: schoolClass?.homeroom_teacher?.id ?? null,
    });
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!url || !form.data.academic_year_id) return;
        form.submit(schoolClass ? 'put' : 'post', url, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    }
    return (
        <AdminDialog
            title={schoolClass ? 'Ubah kelas' : 'Tambah kelas'}
            description="Lengkapi data rombongan belajar."
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="class-name">Nama kelas</Label>
                    <Input
                        id="class-name"
                        className="w-full"
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                        placeholder="Contoh: XI IPA 3"
                        aria-invalid={Boolean(form.errors.name)}
                        required
                    />
                    <InputError message={form.errors.name} />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="class-level">Tingkat kelas</Label>
                    <Select
                        value={form.data.level}
                        onValueChange={(value) =>
                            form.setData('level', value as ClassLevel)
                        }
                        required
                    >
                        <SelectTrigger
                            id="class-level"
                            className="w-full"
                            aria-invalid={Boolean(form.errors.level)}
                        >
                            <SelectValue placeholder="Pilih tingkat" />
                        </SelectTrigger>
                        <SelectContent>
                            {CLASS_LEVELS.map((level) => (
                                <SelectItem key={level} value={level}>
                                    Tingkat {level}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.level} />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="class-year">Tahun ajaran</Label>
                    <Select
                        value={form.data.academic_year_id?.toString() ?? ''}
                        onValueChange={(value) =>
                            form.setData('academic_year_id', Number(value))
                        }
                        required
                    >
                        <SelectTrigger
                            id="class-year"
                            className="w-full"
                            aria-invalid={Boolean(form.errors.academic_year_id)}
                        >
                            <SelectValue placeholder="Pilih tahun ajaran" />
                        </SelectTrigger>
                        <SelectContent>
                            {availableAcademicYears.map((year) => (
                                <SelectItem
                                    key={year.id}
                                    value={year.id.toString()}
                                >
                                    {year.name} · {STATUS_LABELS[year.status]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.academic_year_id} />
                    {availableAcademicYears.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            Belum ada Tahun Ajaran yang tersedia. Buat Tahun
                            Ajaran terlebih dahulu.
                        </p>
                    )}
                </div>
                {teachers && (
                    <div className="grid gap-1.5">
                        <Label htmlFor="class-teacher">Wali kelas</Label>
                        <Select
                            value={
                                form.data.homeroom_teacher_id?.toString() ??
                                NO_TEACHER
                            }
                            onValueChange={(value) =>
                                form.setData(
                                    'homeroom_teacher_id',
                                    value === NO_TEACHER ? null : Number(value),
                                )
                            }
                        >
                            <SelectTrigger
                                id="class-teacher"
                                className="w-full"
                                aria-invalid={Boolean(
                                    form.errors.homeroom_teacher_id,
                                )}
                            >
                                <SelectValue placeholder="Pilih wali kelas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NO_TEACHER}>
                                    Belum ditentukan
                                </SelectItem>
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
                        <InputError message={form.errors.homeroom_teacher_id} />
                    </div>
                )}
                {!url && (
                    <p role="status" className="text-sm text-muted-foreground">
                        Penyimpanan belum tersedia karena backend kelas belum
                        terhubung.
                    </p>
                )}
                <DialogFooter className="border-t border-border pt-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={form.processing}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        disabled={
                            !url ||
                            !form.data.academic_year_id ||
                            form.processing
                        }
                    >
                        {form.processing ? 'Menyimpan…' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}
