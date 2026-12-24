import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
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
import type { UserFormData, UserRole } from '@/types/managed-user';

const MAX_ROWS = 50;
const EMPTY_USER: UserFormData = { name: '', email: '', role: 'murid' };

export function BulkUserDialog({ onClose }: { onClose: () => void }) {
    const form = useForm<{ users: UserFormData[] }>({
        users: [{ ...EMPTY_USER }],
    });
    const rows = form.data.users;
    const errors = form.errors as Record<string, string>;

    function updateRow(index: number, changes: Partial<UserFormData>) {
        form.setData(
            'users',
            rows.map((row, i) => (i === index ? { ...row, ...changes } : row)),
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/admin/users/bulk', {
            preserveScroll: true,
            onSuccess: onClose,
        });
    }

    return (
        <AdminDialog
            title="Tambah Banyak Pengguna"
            description="Masukkan beberapa akun sekaligus. Maksimal 50 pengguna."
            onClose={onClose}
            busy={form.processing}
            className="max-w-3xl"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">
                        Daftar akun ({rows.length}/{MAX_ROWS})
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={rows.length >= MAX_ROWS || form.processing}
                        onClick={() =>
                            form.setData('users', [...rows, { ...EMPTY_USER }])
                        }
                    >
                        <Plus />
                        Tambah Baris
                    </Button>
                </div>

                {rows.map((row, index) => (
                    <fieldset
                        key={index}
                        disabled={form.processing}
                        className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-[1fr_1fr_8rem_auto]"
                    >
                        <legend className="px-1 text-xs font-medium">
                            Pengguna {index + 1}
                        </legend>
                        <div className="grid content-start gap-1">
                            <Input
                                aria-label={`Nama pengguna ${index + 1}`}
                                placeholder="Nama lengkap"
                                value={row.name}
                                onChange={(e) =>
                                    updateRow(index, { name: e.target.value })
                                }
                                maxLength={255}
                                required
                            />
                            <InputError message={errors[`users.${index}.name`]} />
                        </div>
                        <div className="grid content-start gap-1">
                            <Input
                                type="email"
                                aria-label={`Email pengguna ${index + 1}`}
                                placeholder="Email"
                                value={row.email}
                                onChange={(e) =>
                                    updateRow(index, { email: e.target.value })
                                }
                                maxLength={255}
                                required
                            />
                            <InputError message={errors[`users.${index}.email`]} />
                        </div>
                        <div className="grid content-start gap-1">
                            <Select
                                value={row.role}
                                onValueChange={(role) =>
                                    updateRow(index, { role: role as UserRole })
                                }
                                disabled={form.processing}
                            >
                                <SelectTrigger aria-label={`Peran pengguna ${index + 1}`}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="guru">Guru</SelectItem>
                                    <SelectItem value="murid">Murid</SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError message={errors[`users.${index}.role`]} />
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Hapus baris ${index + 1}`}
                            disabled={rows.length <= 1}
                            onClick={() =>
                                form.setData(
                                    'users',
                                    rows.filter((_, i) => i !== index),
                                )
                            }
                        >
                            <Trash2 />
                        </Button>
                    </fieldset>
                ))}

                <InputError message={errors.users} />
                <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                    Setiap akun mendapatkan ID dan kode aktivasi berbeda.
                    Seluruh akun dibuat dalam satu transaksi.
                </p>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={form.processing}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing
                            ? 'Menyimpan…'
                            : `Buat ${rows.length} Akun`}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}