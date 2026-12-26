import { useForm } from '@inertiajs/react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import type { SchoolClass } from '@/types/school-class';

type Props = {
    schoolClass: SchoolClass;
    onClose: () => void;
};

export function DeleteClassDialog({ schoolClass, onClose }: Props) {
    const form = useForm({});
    const url = schoolClass.destroy_url;
    const error = Object.values(form.errors)[0] as string | undefined;

    function handleDelete() {
        if (url) {
            form.delete(url, { preserveScroll: true, onSuccess: onClose });
        }
    }

    return (
        <AdminDialog
            title="Hapus kelas?"
            description={
                <>
                    Kelas <strong>{schoolClass.name}</strong> (
                    {schoolClass.academic_year}) akan dihapus. Periksa kembali,
                    karena data murid atau pembelajaran yang terkait dengan
                    kelas ini dapat terdampak.
                </>
            }
            onClose={onClose}
        >
            <InputError message={error} />
            {!url && (
                <p role="status" className="text-sm text-muted-foreground">
                    Penghapusan belum tersedia karena backend kelas belum
                    terhubung.
                </p>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                    Batal
                </Button>
                <Button
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={!url || form.processing}
                >
                    {form.processing ? 'Menghapus…' : 'Hapus kelas'}
                </Button>
            </DialogFooter>
        </AdminDialog>
    );
}
