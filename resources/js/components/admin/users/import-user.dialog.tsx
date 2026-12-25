import { useForm } from '@inertiajs/react';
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
import { showSuccess } from '@/lib/success';

type Preview = {
    rows: {
        number: number;
        name: string | null;
        email: string | null;
    }[];
    errors: string[];
};

type FormData = {
    role: 'guru' | 'murid';
    file: File | null;
};

export function ImportUserDialog() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <FileSpreadsheet />
                Import Excel
            </Button>

            {open && (
                <ImportForm onClose={() => setOpen(false)} />
            )}
        </>
    );
}

function ImportForm({ onClose }: { onClose: () => void }) {
    const [preview, setPreview] = useState<Preview | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const form = useForm<FormData>({
        role: 'murid',
        file: null,
    });

    const ready =
        preview !== null &&
        preview.errors.length === 0 &&
        preview.rows.length > 0;

    function handleRoleChange(role: 'guru' | 'murid') {
        form.setData({
            role,
            file: null,
        });

        form.clearErrors();
        setPreview(null);
        setFileInputKey((key) => key + 1);
    }

    function handleFileChange(file: File | null) {
        form.setData({
            ...form.data,
            file,
        });

        form.clearErrors();
        setPreview(null);
    }

    function submit() {
        if (!form.data.file) {
            return;
        }

        if (ready) {
            const totalRows = preview.rows.length;

            form.transform((data) => ({
                role: data.role,
                file: data.file,
            }));

            form.post('/admin/users/import', {
                forceFormData: true,
                preserveScroll: true,

                onSuccess: () => {
                    onClose();

                    showSuccess({
                        title: 'Import Berhasil!',
                        description: `${totalRows} akun berhasil dibuat.`,
                    });
                },
            });

            return;
        }

        form.transform((data) => ({
            role: data.role,
            file: data.file,
        }));

        form.post('/admin/users/import/preview', {
            forceFormData: true,
            preserveScroll: true,

            onSuccess: (page) => {
                const result = page.props.importPreview as
                    | Preview
                    | null;

                if (!result) {
                    setPreview({
                        rows: [],
                        errors: [
                            'Data preview tidak ditemukan. Periksa konfigurasi props Inertia.',
                        ],
                    });

                    return;
                }

                setPreview(result);
            },
        });
    }

    return (
        <AdminDialog
            title="Import Pengguna"
            description="Unduh template, isi datanya, lalu unggah."
            onClose={onClose}
            busy={form.processing}
            className="max-w-2xl"
        >
            <div className="grid grid-cols-2 gap-2">
                {(['murid', 'guru'] as const).map((role) => (
                    <Button
                        key={role}
                        type="button"
                        variant={
                            form.data.role === role
                                ? 'default'
                                : 'outline'
                        }
                        disabled={form.processing}
                        onClick={() => handleRoleChange(role)}
                    >
                        {role === 'guru' ? 'Guru' : 'Murid'}
                    </Button>
                ))}
            </div>

            <Button
                variant="link"
                className="self-start px-0"
                asChild
            >
                <a
                    href={`/admin/users/import/template/${form.data.role}`}
                >
                    <Download />
                    Unduh template {form.data.role}
                </a>
            </Button>

            <p className="text-xs text-muted-foreground">
                Format kolom NIP, NIS, NISN, dan Telepon sebagai Teks
                di Excel agar angka nol di depan tidak hilang.
                Maksimal 100 baris. Preview berlaku selama 15 menit.
            </p>

            <Input
                key={fileInputKey}
                type="file"
                accept=".xlsx"
                aria-label="File Excel"
                disabled={form.processing}
                className="h-auto cursor-pointer rounded-xl border-dashed p-3 file:mr-3 file:cursor-pointer file:rounded-md file:bg-muted file:px-3"
                onChange={(event) =>
                    handleFileChange(
                        event.target.files?.[0] ?? null,
                    )
                }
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
                        {preview.errors.map((error, index) => (
                            <li
                                key={`${index}-${error}`}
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
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <CircleCheck className="size-5" />
                        </div>

                        <div>
                            <p className="text-sm font-semibold">
                                {preview.rows.length} {form.data.role}{' '}
                                siap diimpor
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Periksa nama dan email sebelum melanjutkan.
                            </p>
                        </div>
                    </div>

                    <ol className="max-h-60 space-y-2 overflow-y-auto pr-1">
                        {preview.rows.map((row, index) => (
                            <li
                                key={row.number}
                                className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:border-primary/40"
                            >
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                    {(row.name ?? '?')
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">
                                        {row.name}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {row.email}
                                    </p>
                                </div>

                                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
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
                    disabled={
                        !form.data.file ||
                        form.processing
                    }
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