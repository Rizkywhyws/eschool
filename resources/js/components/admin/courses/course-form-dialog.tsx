import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { showSuccess } from '@/lib/success';
import type { Course } from '@/types/course';

type Props = {
    course: Course | null;
    onClose: () => void;
};

export function CourseFormDialog({ course, onClose }: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        code: course?.code ?? '',
        name: course?.name ?? '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                showSuccess({
                    title: course
                        ? 'Perubahan Disimpan!'
                        : 'Mapel Ditambahkan!',
                    description: `${data.name} berhasil disimpan.`,
                });
            },
        };

        if (course) {
            put(`/admin/courses/${course.id}`, options);
        } else {
            post('/admin/courses', options);
        }
    }

    return (
        <AdminDialog
            title={`${course ? 'Ubah' : 'Tambah'} Mata Pelajaran`}
            description="Isi kode dan nama mata pelajaran."
            onClose={onClose}
            busy={processing}
        >
            <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="code">Kode Mata Pelajaran</Label>
                    <Input
                        id="code"
                        required
                        maxLength={20}
                        placeholder="Contoh: KIM-11"
                        className="font-mono"
                        value={data.code}
                        onChange={(e) => setData('code', e.target.value)}
                    />
                    <InputError message={errors.code} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="name">Nama Mata Pelajaran</Label>
                    <Input
                        id="name"
                        required
                        maxLength={100}
                        placeholder="Contoh: Kimia"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                    />
                    <InputError message={errors.name} />
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={processing}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}
