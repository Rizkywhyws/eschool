import { Form, Head } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa Kata Sandi" />

            {status && (
                <div
                    role="status"
                    className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700"
                >
                    <CheckCircle2 className="size-4 shrink-0" />
                    <p>{status}</p>
                </div>
            )}

            <Form {...email.form()} className="flex flex-col gap-4">
                {({ processing, errors }) => (
                    <>
                        <div className="flex flex-col gap-2">
                            <Label
                                htmlFor="email"
                                className="text-xs font-semibold text-slate-700"
                            >
                                Email sekolah
                            </Label>
                            <div className="relative">
                                <Mail
                                    aria-hidden
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="nama@sekolah.sch.id"
                                    aria-invalid={Boolean(errors.email)}
                                    className="h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-sm shadow-none focus-visible:border-[#2F5FB3] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#2F5FB3]/10"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <Button
                            type="submit"
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                            className="h-11 w-full rounded-xl bg-[#2F5FB3] text-sm font-semibold text-white shadow-md shadow-[#2F5FB3]/15 hover:bg-[#264E96]"
                        >
                            {processing ? <Spinner /> : <Send />}
                            {processing ? 'Mengirim...' : 'Kirim Link Reset'}
                        </Button>
                    </>
                )}
            </Form>

            <TextLink
                href={login()}
                className="mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#2F5FB3] no-underline hover:text-[#264E96]"
            >
                <ArrowLeft className="size-3.5" />
                Kembali ke halaman masuk
            </TextLink>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa Kata Sandi',
    description:
        'Masukkan email akun Anda, kami akan mengirim link untuk mengatur ulang kata sandi.',
};
