import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import {
    EMPTY_IDENTITY,
    IDENTITY_FIELDS,
    toPayload,
} from '@/components/admin/users/identity-fields';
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
import type { ManagedUser, UserFormData, UserRole } from '@/types/managed-user';

type Props = {
    user: ManagedUser | null;
    onClose: () => void;
};

export function UserFormDialog({ user, onClose }: Props) {
    const form = useForm<UserFormData>({
        ...EMPTY_IDENTITY,
        ...Object.fromEntries(
            Object.entries(user?.profile ?? {}).map(([key, value]) => [
                key,
                value ?? '',
            ]),
        ),
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'guru',
    });

    const identityRequired = !user || user.profile !== null;

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform(toPayload);

        const options = { preserveScroll: true, onSuccess: onClose };

        if (user) {
            form.patch(`/admin/users/${user.id}`, options);
        } else {
            form.post('/admin/users', options);
        }
    }

    return (
        <AdminDialog
            title={user ? 'Ubah Pengguna' : 'Tambah Pengguna'}
            description="Lengkapi informasi akun pengguna."
            onClose={onClose}
            busy={form.processing}
            className="sm:max-w-2xl"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid items-start gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="user-name">Nama Lengkap</Label>
                        <Input
                            id="user-name"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            maxLength={255}
                            required
                        />
                        <InputError message={form.errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="user-email">Email</Label>
                        <Input
                            id="user-email"
                            type="email"
                            value={form.data.email}
                            onChange={(e) =>
                                form.setData('email', e.target.value)
                            }
                            placeholder="nama@sekolah.sch.id"
                            maxLength={255}
                            required
                        />
                        <InputError message={form.errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="user-role">Peran Pengguna</Label>
                        <Select
                            value={form.data.role}
                            onValueChange={(role) =>
                                form.setData('role', role as UserRole)
                            }
                            disabled={user !== null}
                        >
                            <SelectTrigger id="user-role" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="guru">Guru</SelectItem>
                                <SelectItem value="murid">Murid</SelectItem>
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.role} />
                    </div>

                    {IDENTITY_FIELDS[form.data.role].map(
                        ({ key, label, maxLength, pattern, required }) => (
                            <div key={key} className="grid gap-2">
                                <Label htmlFor={`user-${key}`}>{label}</Label>
                                <Input
                                    id={`user-${key}`}
                                    value={form.data[key]}
                                    onChange={(e) =>
                                        form.setData(key, e.target.value)
                                    }
                                    maxLength={maxLength}
                                    pattern={pattern}
                                    required={required && identityRequired}
                                />
                                <InputError message={form.errors[key]} />
                            </div>
                        ),
                    )}
                </div>

                <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                    {user
                        ? 'Peran pengguna tidak dapat diubah setelah akun dibuat.'
                        : 'Sistem akan membuat ID dan kode aktivasi unik. Pengguna membuat password sendiri melalui halaman aktivasi.'}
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
                            : user
                              ? 'Simpan Perubahan'
                              : 'Tambah Pengguna'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}
