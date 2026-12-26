import { Head, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    IdCard,
    KeyRound,
    LockKeyhole,
    ShieldCheck,
} from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { showSuccess } from '@/lib/success';

const field =
    'h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-sm shadow-none focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-500/10';

const fieldIcon =
    'pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-slate-400';

const labelClass = 'text-xs font-semibold text-slate-700';

export default function ActivateAccount() {
    const form = useForm({
        user_code: '',
        activation_code: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.post('/activate', {
            onSuccess: () => {
                form.reset();
                showSuccess({
                    title: 'Akun Aktif!',
                    description:
                        'Silakan masuk dengan email dan password Anda.',
                });
            },
        });
    }

    const passwords = [
        ['password', 'Password baru', 'Minimal 8 karakter'],
        ['password_confirmation', 'Ulangi password', 'Ketik ulang password'],
    ] as const;

    return (
        <>
            <Head title="Aktivasi Akun" />

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="user_code" className={labelClass}>
                            ID Pengguna
                        </Label>
                        <div className="relative">
                            <IdCard className={fieldIcon} aria-hidden />
                            <Input
                                id="user_code"
                                value={form.data.user_code}
                                onChange={(e) =>
                                    form.setData(
                                        'user_code',
                                        e.target.value
                                            .toUpperCase()
                                            .replace(/\s/g, ''),
                                    )
                                }
                                placeholder="STD1234567"
                                maxLength={10}
                                autoComplete="off"
                                required
                                className={`${field} font-mono`}
                            />
                        </div>
                        <InputError message={form.errors.user_code} />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="activation_code" className={labelClass}>
                            Kode Aktivasi
                        </Label>
                        <div className="relative">
                            <KeyRound className={fieldIcon} aria-hidden />
                            <Input
                                id="activation_code"
                                value={form.data.activation_code}
                                onChange={(e) =>
                                    form.setData(
                                        'activation_code',
                                        e.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="A7K9-P2Q4"
                                maxLength={12}
                                autoComplete="off"
                                required
                                className={`${field} font-mono tracking-wider`}
                            />
                        </div>
                        <InputError message={form.errors.activation_code} />
                    </div>
                </div>

                {passwords.map(([name, label, placeholder]) => (
                    <div key={name} className="flex flex-col gap-2">
                        <Label htmlFor={name} className={labelClass}>
                            {label}
                        </Label>
                        <div className="relative">
                            <LockKeyhole className={fieldIcon} aria-hidden />
                            <PasswordInput
                                id={name}
                                name={name}
                                value={form.data[name]}
                                onChange={(e) =>
                                    form.setData(name, e.target.value)
                                }
                                placeholder={placeholder}
                                autoComplete="new-password"
                                required
                                className={field}
                            />
                        </div>
                        <InputError message={form.errors[name]} />
                    </div>
                ))}

                <p className="flex gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-800">
                    <ShieldCheck className="size-4 shrink-0 text-blue-600" />
                    Kode hanya bisa dipakai satu kali dan berlaku tujuh hari.
                </p>

                <Button
                    type="submit"
                    disabled={form.processing}
                    className="h-11 w-full rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-md shadow-blue-600/15 hover:bg-blue-700"
                >
                    {form.processing && <Spinner />}
                    {form.processing ? 'Mengaktifkan...' : 'Aktifkan Akun'}
                </Button>

                <TextLink
                    href="/login"
                    className="flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-600 no-underline"
                >
                    <ArrowLeft className="size-3.5" />
                    Kembali ke Login
                </TextLink>
            </form>
        </>
    );
}

ActivateAccount.layout = {
    title: 'Aktivasi Akun',
    description: 'Masukkan data dari kartu aktivasi, lalu buat password Anda.',
};
