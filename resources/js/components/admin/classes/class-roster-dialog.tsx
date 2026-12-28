import { router, useForm } from '@inertiajs/react';
import {
    ArrowRightLeft,
    ClipboardCheck,
    Download,
    FileSpreadsheet,
    Upload,
    UserMinus,
    UserPlus,
    UsersRound,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { showSuccess } from '@/lib/success';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { ClassStudent, SchoolClass } from '@/types/school-class';
type ImportStatus =
    | 'valid'
    | 'not_found'
    | 'already_assigned'
    | 'duplicate'
    | 'invalid';
type ImportPreviewRow = {
    nisn: string;
    name: string | null;
    status: ImportStatus;
    message: string | null;
};
type ImportPreview = {
    summary: {
        total_rows: number;
        valid: number;
        not_found: number;
        already_assigned: number;
        duplicates: number;
        invalid: number;
    };
    rows: ImportPreviewRow[];
};
type MemberImportPreview = {
    rows: {
        number: number;
        nisn: string;
        name: string;
        email: string;
        status: string;
        message: string;
        is_valid: boolean;
    }[];
    total_count: number;
    ready_count: number;
    skipped_count: number;
};
type PreviewErrorResponse = {
    message?: string;
    errors?: Record<string, string | string[]>;
};
type Props = {
    schoolClass: SchoolClass;
    onClose: () => void;
};
const STATUS_STYLES: Record<
    ImportStatus,
    { label: string; className: string }
> = {
    valid: {
        label: 'Valid',
        className: 'text-emerald-700',
    },
    not_found: {
        label: 'Tidak Ditemukan',
        className: 'text-red-600',
    },
    already_assigned: {
        label: 'Sudah Terdaftar',
        className: 'text-amber-700',
    },
    duplicate: {
        label: 'Duplikat',
        className: 'text-slate-500',
    },
    invalid: {
        label: 'Format Tidak Valid',
        className: 'text-red-600',
    },
};
const STATUS_MAP: Record<string, ImportStatus> = {
    ready: 'valid',
    not_found: 'not_found',
    already_in_class: 'already_assigned',
    assigned_elsewhere: 'already_assigned',
    duplicate: 'duplicate',
    invalid_nisn: 'invalid',
    inactive: 'invalid',
    graduated: 'invalid',
    invalid_role: 'invalid',
};
function ImportStatusLabel({ status }: { status: ImportStatus }) {
    const style = STATUS_STYLES[status];
    return (
        <span
            className={`text-xs font-medium whitespace-nowrap ${style.className}`}
        >
            {style.label}
        </span>
    );
}
export function ClassRosterDialog({ schoolClass, onClose }: Props) {
    const [preview, setPreview] = useState<ImportPreview | null>(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewError, setPreviewError] = useState<string | null>(null);
    const [transferStudent, setTransferStudent] = useState<ClassStudent | null>(
        null,
    );
    const fileInputRef = useRef<HTMLInputElement>(null);
    const form = useForm<{ file: File | null }>({
        file: null,
    });
    const transferForm = useForm<{ target_class_id: number | null }>({
        target_class_id: null,
    });
    const members = schoolClass.students ?? [];
    const transferTargets = schoolClass.transfer_targets ?? [];
    const selectedFile = form.data.file;
    const membersUrl = schoolClass.members_url?.replace(/\/$/, '');
    const templateUrl = membersUrl ? `${membersUrl}/import/template` : null;
    const previewUrl = membersUrl ? `${membersUrl}/import/preview` : null;
    const importUrl = membersUrl ? `${membersUrl}/import` : null;
    function handleFileChange(file: File | null) {
        form.setData('file', file);
        form.clearErrors();
        setPreview(null);
        setPreviewError(null);
    }
    async function handlePreview() {
        if (!selectedFile || !previewUrl) return;
        setPreviewLoading(true);
        setPreview(null);
        setPreviewError(null);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            const csrfToken = document.querySelector<HTMLMetaElement>(
                'meta[name="csrf-token"]',
            )?.content;
            const response = await fetch(previewUrl, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: formData,
            });
            const contentType = response.headers.get('content-type') ?? '';
            if (!contentType.includes('application/json')) {
                throw new Error(
                    response.status === 404
                        ? 'Endpoint preview tidak ditemukan. Periksa route Laravel.'
                        : 'Server mengembalikan HTML, bukan JSON. Periksa route, autentikasi, dan respons controller.',
                );
            }
            const result = (await response.json()) as
                | MemberImportPreview
                | PreviewErrorResponse;
            if (!response.ok) {
                const errors = 'errors' in result ? result.errors : undefined;
                const validationMessage = Object.values(errors ?? {})
                    .flat()
                    .find(
                        (message): message is string =>
                            typeof message === 'string',
                    );
                throw new Error(
                    validationMessage ??
                        ('message' in result ? result.message : undefined) ??
                        'File Excel gagal divalidasi.',
                );
            }
            if (
                !('rows' in result) ||
                !Array.isArray(result.rows) ||
                !('total_count' in result) ||
                !('ready_count' in result) ||
                !('skipped_count' in result)
            ) {
                throw new Error('Format respons preview tidak valid.');
            }
            const rows: ImportPreviewRow[] = result.rows.map((row) => ({
                nisn: row.nisn,
                name: row.name,
                status: STATUS_MAP[row.status] ?? 'invalid',
                message: row.message,
            }));
            setPreview({
                summary: {
                    total_rows: result.total_count,
                    valid: result.ready_count,
                    not_found: rows.filter((row) => row.status === 'not_found')
                        .length,
                    already_assigned: rows.filter(
                        (row) => row.status === 'already_assigned',
                    ).length,
                    duplicates: rows.filter((row) => row.status === 'duplicate')
                        .length,
                    invalid: rows.filter((row) => row.status === 'invalid')
                        .length,
                },
                rows,
            });
        } catch (error) {
            setPreviewError(
                error instanceof Error
                    ? error.message
                    : 'Terjadi kesalahan saat memproses file.',
            );
        } finally {
            setPreviewLoading(false);
        }
    }
    function handleImport() {
        if (
            !importUrl ||
            !selectedFile ||
            !preview ||
            preview.summary.valid < 1
        )
            return;
        const validCount = preview.summary.valid;
        form.post(importUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                if (fileInputRef.current) fileInputRef.current.value = '';
                setPreview(null);
                setPreviewError(null);
                showSuccess({
                    title: 'Murid Ditambahkan!',
                    description: `${validCount} murid berhasil ditambahkan ke ${schoolClass.name}.`,
                });
            },
        });
    }
    function removeStudent({ name, remove_url }: ClassStudent) {
        if (!remove_url) return;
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
    function openTransfer(student: ClassStudent) {
        transferForm.reset();
        transferForm.clearErrors();
        setTransferStudent(student);
    }
    function closeTransfer() {
        setTransferStudent(null);
        transferForm.reset();
        transferForm.clearErrors();
    }
    function handleTransfer() {
        if (
            !transferStudent?.transfer_url ||
            !transferForm.data.target_class_id
        )
            return;
        const student = transferStudent;
        const target = transferTargets.find(
            (item) => item.id === transferForm.data.target_class_id,
        );
        if (!target) return;
        confirmAction({
            title: 'Pindahkan Murid?',
            description: `${student.name} akan dipindahkan dari ${schoolClass.name} ke ${target.name}. Riwayat kelas asal tetap disimpan.`,
            confirmText: 'Ya, Pindahkan',
            icon: ArrowRightLeft,
            success: {
                title: 'Murid Berhasil Dipindahkan!',
                description: `${student.name} sekarang terdaftar di ${target.name}.`,
            },
            onConfirm: (callbacks) =>
                transferForm.post(student.transfer_url!, {
                    ...callbacks,
                    preserveScroll: true,
                    onSuccess: () => {
                        callbacks.onSuccess?.();
                        closeTransfer();
                    },
                }),
        });
    }
    const summary = preview?.summary;
    const error = Object.values(form.errors)[0] as string | undefined;
    return (
        <AdminDialog
            title={`Kelola Rombel ${schoolClass.name}`}
            description={`Tingkat ${schoolClass.level} · ${schoolClass.academic_year} · Wali kelas: ${schoolClass.homeroom_teacher?.name ?? 'Belum ditentukan'}`}
            onClose={onClose}
            busy={form.processing || previewLoading || transferForm.processing}
            className="max-w-3xl"
        >
            <div className="space-y-6">
                <section className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                            <UsersRound className="mt-0.5 size-4 shrink-0 text-slate-500" />
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900">
                                    Daftar Murid
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Murid yang terdaftar pada rombel ini dalam
                                    Tahun Ajaran terkait.
                                </p>
                            </div>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums">
                            {members.length} murid
                        </span>
                    </div>
                    <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200">
                        {members.length > 0 ? (
                            <ul className="divide-y divide-slate-100">
                                {members.map((student) => (
                                    <li
                                        key={student.id}
                                        className="px-3.5 py-2.5"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-slate-700">
                                                    {student.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    {student.identifier}
                                                </p>
                                            </div>
                                            {transferTargets.length > 0 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Pindahkan ${student.name}`}
                                                    title="Pindahkan murid"
                                                    disabled={
                                                        form.processing ||
                                                        transferForm.processing
                                                    }
                                                    className="size-8 shrink-0 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                                                    onClick={() =>
                                                        openTransfer(student)
                                                    }
                                                >
                                                    <ArrowRightLeft className="size-4" />
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Keluarkan ${student.name}`}
                                                title="Keluarkan murid"
                                                disabled={
                                                    form.processing ||
                                                    transferForm.processing
                                                }
                                                className="size-8 shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                                onClick={() =>
                                                    removeStudent(student)
                                                }
                                            >
                                                <UserMinus className="size-4" />
                                            </Button>
                                        </div>
                                        {transferStudent?.id === student.id && (
                                            <div className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3">
                                                <label className="text-xs font-medium text-slate-700">
                                                    Pindahkan ke Kelas
                                                </label>
                                                <Select
                                                    value={
                                                        transferForm.data.target_class_id?.toString() ??
                                                        ''
                                                    }
                                                    onValueChange={(value) =>
                                                        transferForm.setData(
                                                            'target_class_id',
                                                            Number(value),
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger className="w-full bg-white">
                                                        <SelectValue placeholder="Pilih Kelas tujuan" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {transferTargets.map(
                                                            (target) => (
                                                                <SelectItem
                                                                    key={
                                                                        target.id
                                                                    }
                                                                    value={target.id.toString()}
                                                                >
                                                                    {
                                                                        target.name
                                                                    }{' '}
                                                                    · Tingkat{' '}
                                                                    {
                                                                        target.level
                                                                    }
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                <InputError
                                                    message={
                                                        transferForm.errors
                                                            .target_class_id
                                                    }
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={closeTransfer}
                                                        disabled={
                                                            transferForm.processing
                                                        }
                                                    >
                                                        Batal
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={handleTransfer}
                                                        disabled={
                                                            !transferForm.data
                                                                .target_class_id ||
                                                            transferForm.processing
                                                        }
                                                    >
                                                        <ArrowRightLeft className="size-3.5" />
                                                        Pindahkan
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-4 py-8 text-center text-sm text-slate-500">
                                Belum ada murid yang terdaftar di rombel ini.
                            </p>
                        )}
                    </div>
                    {transferTargets.length === 0 && members.length > 0 && (
                        <p className="text-xs text-slate-500">
                            Tidak ada Kelas tujuan lain pada Tahun Ajaran ini.
                        </p>
                    )}
                </section>
                <section className="space-y-4 border-t border-slate-200 pt-5">
                    <div className="flex items-start gap-2.5">
                        <FileSpreadsheet className="mt-0.5 size-4 shrink-0 text-slate-500" />
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Import Murid melalui Excel
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                Tambahkan beberapa murid sekaligus menggunakan
                                NISN dari akun murid yang sudah terdaftar.
                                Gunakan template dan simpan kolom NISN sebagai
                                teks agar angka nol di depan tidak hilang.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-700">
                                Template Anggota Kelas.xlsx
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Format daftar NISN murid.
                            </p>
                        </div>
                        {templateUrl ? (
                            <a
                                href={templateUrl}
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                            >
                                <Download className="size-3.5" />
                                Unduh Template
                            </a>
                        ) : (
                            <span className="text-xs text-slate-400">
                                Template belum tersedia.
                            </span>
                        )}
                    </div>
                    <div className="space-y-2">
                        <label
                            htmlFor="class-member-excel"
                            className="text-xs font-medium text-slate-700"
                        >
                            File Excel
                        </label>
                        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                {selectedFile ? (
                                    <>
                                        <p className="truncate text-sm font-medium text-slate-700">
                                            {selectedFile.name}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {(selectedFile.size / 1024).toFixed(
                                                1,
                                            )}{' '}
                                            KB
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-sm text-slate-600">
                                            Belum ada file dipilih
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Format yang didukung: .xlsx
                                        </p>
                                    </>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                id="class-member-excel"
                                type="file"
                                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                disabled={form.processing || previewLoading}
                                onChange={(event) =>
                                    handleFileChange(
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                                className="sr-only"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="shrink-0"
                                disabled={form.processing || previewLoading}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload className="size-3.5" />
                                {selectedFile ? 'Ganti File' : 'Pilih File'}
                            </Button>
                        </div>
                        <InputError message={error} />
                        {previewError && (
                            <p
                                role="alert"
                                className="text-xs leading-relaxed text-red-600"
                            >
                                {previewError}
                            </p>
                        )}
                    </div>
                    <div className="flex justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={
                                !selectedFile ||
                                !previewUrl ||
                                previewLoading ||
                                form.processing
                            }
                            onClick={handlePreview}
                        >
                            {previewLoading ? (
                                <>
                                    <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                                    Memeriksa File...
                                </>
                            ) : (
                                <>
                                    <ClipboardCheck className="size-3.5" />
                                    Validasi File
                                </>
                            )}
                        </Button>
                    </div>
                    {preview && summary && (
                        <div className="space-y-4 border-t border-slate-200 pt-5">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-900">
                                    Hasil Validasi
                                </h4>
                                <p className="mt-1 text-xs text-slate-500">
                                    Periksa hasil pencocokan NISN sebelum
                                    menambahkan murid.
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-y border-slate-100 py-4 sm:grid-cols-3">
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Total Baris
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-slate-800 tabular-nums">
                                        {summary.total_rows}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Valid
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-emerald-700 tabular-nums">
                                        {summary.valid}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Tidak Ditemukan
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-red-600 tabular-nums">
                                        {summary.not_found}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Sudah Terdaftar
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-amber-700 tabular-nums">
                                        {summary.already_assigned}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Duplikat
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-slate-700 tabular-nums">
                                        {summary.duplicates}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Format Tidak Valid
                                    </p>
                                    <p className="mt-1 text-lg font-semibold text-red-600 tabular-nums">
                                        {summary.invalid}
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between gap-3">
                                    <h4 className="text-xs font-semibold text-slate-700">
                                        Rincian Murid
                                    </h4>
                                    <span className="text-xs text-slate-500 tabular-nums">
                                        {preview.rows.length} baris
                                    </span>
                                </div>
                                <div className="max-h-56 [scrollbar-width:none] overflow-auto rounded-lg border border-slate-200 [&::-webkit-scrollbar]:hidden">
                                    <table className="w-full min-w-[550px] text-left">
                                        <thead className="sticky top-0 z-10 bg-slate-50">
                                            <tr className="border-b border-slate-200">
                                                <th className="px-3.5 py-2.5 text-xs font-medium text-slate-500">
                                                    NISN
                                                </th>
                                                <th className="px-3.5 py-2.5 text-xs font-medium text-slate-500">
                                                    Nama Murid
                                                </th>
                                                <th className="px-3.5 py-2.5 text-xs font-medium text-slate-500">
                                                    Hasil Validasi
                                                </th>
                                                <th className="px-3.5 py-2.5 text-xs font-medium text-slate-500">
                                                    Keterangan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {preview.rows.length > 0 ? (
                                                preview.rows.map(
                                                    (row, index) => (
                                                        <tr
                                                            key={`${row.nisn}-${index}`}
                                                        >
                                                            <td className="px-3.5 py-2.5 text-xs text-slate-600 tabular-nums">
                                                                {row.nisn ||
                                                                    '—'}
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-xs font-medium text-slate-700">
                                                                {row.name ||
                                                                    '—'}
                                                            </td>
                                                            <td className="px-3.5 py-2.5">
                                                                <ImportStatusLabel
                                                                    status={
                                                                        row.status
                                                                    }
                                                                />
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-xs text-slate-500">
                                                                {row.message ||
                                                                    '—'}
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-4 py-8 text-center text-xs text-slate-500"
                                                    >
                                                        Tidak ada baris untuk
                                                        ditampilkan.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs leading-relaxed text-slate-500">
                                    {summary.valid > 0 ? (
                                        <>
                                            <span className="font-medium text-emerald-700">
                                                {summary.valid} murid valid
                                            </span>{' '}
                                            dapat ditambahkan. Baris lainnya
                                            tidak akan ikut diimpor.
                                        </>
                                    ) : (
                                        'Tidak ada murid valid yang dapat ditambahkan. Periksa kembali file Excel.'
                                    )}
                                </p>
                                <Button
                                    type="button"
                                    className="shrink-0"
                                    disabled={
                                        summary.valid === 0 ||
                                        form.processing ||
                                        !importUrl
                                    }
                                    onClick={handleImport}
                                >
                                    <UserPlus className="size-4" />
                                    {form.processing
                                        ? 'Menambahkan Murid...'
                                        : `Tambahkan ${summary.valid} Murid`}
                                </Button>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </AdminDialog>
    );
}
