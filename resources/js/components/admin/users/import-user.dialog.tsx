import { useForm, usePage } from '@inertiajs/react';
import {
    CircleAlert,
    CircleCheck,
    Download,
    FileSpreadsheet,
} from 'lucide-react';
import { useState } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { showSuccess } from '@/lib/success';

const NO_CLASS = 'none';

type ClassOption = { id: number; label: string };

type Preview = {
    rows: { number: number; name: string | null; email: string | null }[];
    errors: string[];
};

export function ImportUserDialog() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <FileSpreadsheet />
                Import Excel
            </Button>
            {open && <ImportForm onClose={() => setOpen(false)} />}
        </>
    );
}

function ImportForm({ onClose }: { onClose: () => void }) {
    const { classOptions = [] } = usePage<{ classOptions?: ClassOption[] }>()
        .props;
    const [preview, setPreview] = useState<Preview | null>(null);
    const form = useForm<{
        role: 'guru' | 'murid';
        school_class_id: string;
        file: File | null;
    }>({ role: 'murid', school_class_id: '', file: null });

    const ready = preview !== null && preview.errors.length === 0;
    const target = classOptions.find(
        (c) => String(c.id) === form.data.school_class_id,
    );

    function submit() {
        if (ready) {
            form.post('/admin/users/import', {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                    showSuccess({
                        title: 'Import Berhasil!',
                        description: target
                            ? `${preview.rows.length} murid masuk ke ${target.label}.`
                            : `${preview.rows.length} akun berhasil dibuat.`,
                    });
                },
            });

            return;
        }

        form.post('/admin/users/import/preview', {
            preserveScroll: true,
            onSuccess: (page) =>
                setPreview(page.props.importPreview as Preview),
        });
    }

    return (
        <AdminDialog
            title="Import Pengguna"
            description="Unduh template, isi datanya, lalu unggah."
            onClose={onClose}
            busy={form.processing}
            className="sm:max-w-2xl"
        >
            <div className="grid grid-cols-2 gap-2">
                {(['murid', 'guru'] as const).map((role) => (
                    <Button
                        key={role}
                        type="button"
                        variant={
                            form.data.role === role ? 'default' : 'outline'
                        }
                        disabled={form.processing}
                        onClick={() => {
                            form.setData({
                                ...form.data,
                                role,
                                school_class_id: '',
                            });
                            setPreview(null);
                        }}
                    >
                        {role === 'guru' ? 'Guru' : 'Murid'}
                    </Button>
                ))}
            </div>

            {form.data.role === 'murid' && (
                <div className="grid gap-2">
                    <span className="text-sm font-medium">Kelas tujuan</span>
                    <Select
                        value={form.data.school_class_id || NO_CLASS}
                        onValueChange={(value) => {
                            form.setData(
                                'school_class_id',
                                value === NO_CLASS ? '' : value,
                            );
                            setPreview(null);
                        }}
                        disabled={form.processing}
                    >
                        <SelectTrigger
                            aria-label="Kelas tujuan"
                            className="w-full"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={NO_CLASS}>
                                Tanpa kelas
                            </SelectItem>
                            {classOptions.map((option) => (
                                <SelectItem
                                    key={option.id}
                                    value={String(option.id)}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.school_class_id} />
                </div>
            )}

            <Button variant="link" className="self-start px-0" asChild>
                <a href={`/admin/users/import/template/${form.data.role}`}>
                    <Download />
                    Unduh template {form.data.role}
                </a>
            </Button>

            <p className="text-xs text-muted-foreground">
                Format kolom NIP, NIS, NISN, dan Telepon sebagai Teks di Excel.
                Maksimal 100 baris.
            </p>

            <Input
                type="file"
                accept=".xlsx"
                aria-label="File Excel"
                disabled={form.processing}
                className="h-auto cursor-pointer rounded-xl border-dashed p-3 file:mr-3 file:cursor-pointer file:rounded-md file:bg-muted file:px-3"
                onChange={(e) => {
                    form.setData('file', e.target.files?.[0] ?? null);
                    setPreview(null);
                }}
            />
            <InputError message={form.errors.file} />

            {preview && preview.errors.length > 0 && (
                <div
                    role="alert"
                    className="shrink-0 rounded-xl border border-destructive/30 bg-destructive/5 p-3"
                >
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-destructive">
                        <CircleAlert className="size-5 shrink-0" />
                        {preview.errors.length} masalah perlu diperbaiki
                    </div>
                    <ul className="max-h-56 space-y-1.5 overflow-y-auto text-sm">
                        {preview.errors.map((error) => (
                            <li
                                key={error}
                                className="rounded-lg border-l-4 border-destructive bg-background px-3 py-2"
                            >
                                {error}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {ready && (
                <div className="shrink-0 rounded-xl border border-border bg-muted/40 p-3">
                    <div className="mb-3 flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <CircleCheck className="size-5" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold">
                                {preview.rows.length} {form.data.role} siap
                                diimpor
                            </p>
                            {form.data.role === 'murid' && (
                                <p className="text-xs text-muted-foreground">
                                    Kelas tujuan:{' '}
                                    {target?.label ?? 'tanpa kelas'}
                                </p>
                            )}
                        </div>
                    </div>

                    <ol className="max-h-60 space-y-2 overflow-y-auto pr-1">
                        {preview.rows.map((row, index) => (
                            <li
                                key={row.number}
                                className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:border-primary/40"
                            >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                    {(row.name ?? '?').charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">
                                        {row.name}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {row.email}
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                                    {index + 1}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            <DialogFooter>
                <Button
                    variant="outline"
                    onClick={onClose}
                    disabled={form.processing}
                >
                    Batal
                </Button>
                <Button
                    onClick={submit}
                    disabled={!form.data.file || form.processing}
                >
                    {form.processing
                        ? 'Memproses…'
                        : ready
                          ? `Import ${preview.rows.length} Akun`
                          : 'Periksa File'}
                </Button>
            </DialogFooter>
        </AdminDialog>
    );
}
