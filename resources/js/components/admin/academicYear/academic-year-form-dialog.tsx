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
import type { AcademicYearRecord } from '@/types/academic-year';
import { ACADEMIC_YEAR_STATUS_LABELS } from '@/types/academic-year';
import type { AcademicYearStatus } from '@/types/school-class';
type FormData = {
    name: string;
    start_date: string;
    end_date: string;
    status: AcademicYearStatus;
};
type Props = {
    academicYear: AcademicYearRecord | null;
    onClose: () => void;
};
export function AcademicYearFormDialog({ academicYear, onClose }: Props) {
    const url = academicYear
        ? `/admin/academicYear/${academicYear.id}`
        : '/admin/academicYear';
    const form = useForm<FormData>({
        name: academicYear?.name ?? '',
        start_date: academicYear?.start_date ?? '',
        end_date: academicYear?.end_date ?? '',
        status: academicYear?.status ?? 'upcoming',
    });
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.submit(academicYear ? 'put' : 'post', url, {
            preserveScroll: true,
            onSuccess: onClose,
        });
    }
    return (
        <AdminDialog
            title={academicYear ? 'Ubah Tahun Ajaran' : 'Tambah Tahun Ajaran'}
            description="Atur periode dan status Tahun Ajaran."
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="academic-year-name">
                        Nama Tahun Ajaran
                    </Label>
                    <Input
                        id="academic-year-name"
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                        placeholder="Contoh: 2026/2027"
                        pattern="\d{4}/\d{4}"
                        title="Format Tahun Ajaran: 2026/2027"
                        aria-invalid={Boolean(form.errors.name)}
                        required
                    />
                    <InputError message={form.errors.name} />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                        <Label htmlFor="academic-year-start">
                            Tanggal Mulai
                        </Label>
                        <Input
                            id="academic-year-start"
                            type="date"
                            value={form.data.start_date}
                            onChange={(event) =>
                                form.setData('start_date', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.start_date)}
                            required
                        />
                        <InputError message={form.errors.start_date} />
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="academic-year-end">
                            Tanggal Selesai
                        </Label>
                        <Input
                            id="academic-year-end"
                            type="date"
                            value={form.data.end_date}
                            min={form.data.start_date || undefined}
                            onChange={(event) =>
                                form.setData('end_date', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.end_date)}
                            required
                        />
                        <InputError message={form.errors.end_date} />
                    </div>
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="academic-year-status">Status</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            form.setData('status', value as AcademicYearStatus)
                        }
                    >
                        <SelectTrigger
                            id="academic-year-status"
                            className="w-full"
                            aria-invalid={Boolean(form.errors.status)}
                        >
                            <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(ACADEMIC_YEAR_STATUS_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.status} />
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
