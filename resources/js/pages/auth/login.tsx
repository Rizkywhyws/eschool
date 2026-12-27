import { Form, Head } from '@inertiajs/react';
import { AlertCircle, ArrowRight, LockKeyhole, Mail } from 'lucide-react';

import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { showSuccess } from '@/lib/success';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const field =
    'h-12 rounded-lg border-slate-200 bg-white pl-10 text-sm text-slate-900 shadow-sm shadow-slate-950/[0.02] transition-colors placeholder:text-slate-400 focus-visible:border-[#4778B8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#4778B8]/10 aria-invalid:border-red-400 aria-invalid:focus-visible:ring-red-400/10 motion-reduce:transition-none';

const fieldIcon =
    'pointer-events-none absolute left-3.5 top-1/2 z-10 size-[17px] -translate-y-1/2 text-slate-400';

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Masuk" />

            {status && (
                <div
                    role="status"
                    className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-sm leading-5 text-emerald-700"
                >
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                onSuccess={() =>
                    showSuccess({
                        title: 'Login Berhasil!',
                        description: 'Selamat datang kembali di E-School.',
                    })
                }
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => {
                    const message = errors.email ?? errors.password;

                    return (
                        <>
                            {message && (
                                <div
                                    id="login-error"
                                    role="alert"
                                    className="flex items-start gap-2.5 rounded-lg border border-red-200/80 bg-red-50/70 p-3.5 text-sm leading-5 text-red-700"
                                >
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                    <p>{message}</p>
                                </div>
                            )}

                            <div className="flex flex-col gap-2">
                                <Label
                                    htmlFor="email"
                                    className="text-[13px] font-semibold tracking-tight text-slate-700"
                                >
                                    Email sekolah
                                </Label>

                                <div className="relative">
                                    <Mail
                                        className={fieldIcon}
                                        aria-hidden
                                    />

                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoComplete="email"
                                        placeholder="nama@sekolah.sch.id"
                                        aria-invalid={Boolean(errors.email)}
                                        aria-describedby={
                                            message ? 'login-error' : undefined
                                        }
                                        className={field}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label
                                    htmlFor="password"
                                    className="text-[13px] font-semibold tracking-tight text-slate-700"
                                >
                                    Kata sandi
                                </Label>

                                <div className="relative">
                                    <LockKeyhole
                                        className={fieldIcon}
                                        aria-hidden
                                    />

                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        autoComplete="current-password"
                                        placeholder="Masukkan kata sandi"
                                        aria-invalid={Boolean(errors.password)}
                                        toggleLabels={[
                                            'Tampilkan kata sandi',
                                            'Sembunyikan kata sandi',
                                        ]}
                                        className={field}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-0.5">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        className="size-4 rounded-[4px] border-slate-300 data-[state=checked]:border-[#4778B8] data-[state=checked]:bg-[#4778B8]"
                                    />

                                    <Label
                                        htmlFor="remember"
                                        className="cursor-pointer text-xs font-medium text-slate-600"
                                    >
                                        Ingat saya
                                    </Label>
                                </div>

                                {canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="text-xs font-semibold text-[#264E96] no-underline transition-colors hover:text-[#3B669F] hover:underline"
                                    >
                                        Lupa kata sandi?
                                    </TextLink>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="login-button"
                                className="mt-1 h-12 w-full rounded-lg bg-[#2F5FB3] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3B669F] focus-visible:ring-2 focus-visible:ring-[#4778B8] focus-visible:ring-offset-2 motion-reduce:transition-none"
                            >
                                {processing ? (
                                    <>
                                        <Spinner className="mr-2 motion-reduce:animate-none" />
                                        Memproses...
                                    </>
                                ) : (
                                    <>
                                        Masuk ke Akun
                                        <ArrowRight className="ml-2 size-4" />
                                    </>
                                )}
                            </Button>
                        </>
                    );
                }}
            </Form>

            <div className="mt-5 text-center text-xs text-slate-500">
                Punya kartu aktivasi?{' '}
                <TextLink
                    href="/activate"
                    className="font-semibold text-[#264E96] no-underline transition-colors hover:text-[#3B669F] hover:underline"
                >
                    Aktifkan akun
                </TextLink>
            </div>
        </>
    );
}

Login.layout = {
    title: 'Selamat Datang Kembali',
    description:
        'Masuk menggunakan akun sekolah Anda untuk melanjutkan aktivitas pembelajaran.',
};