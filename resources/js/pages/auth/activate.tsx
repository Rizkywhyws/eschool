import { Head, Link, useForm } from "@inertiajs/react";
import { KeyRound, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormEvent } from "react";

interface ActivationForm {
    user_code: string;
    activation_code: string;
    password: string;
    password_confirmation: string;
}

const inputClass =
    "h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

export default function ActivateAccount() {
    const form = useForm<ActivationForm>({
        user_code: "",
        activation_code: "",
        password: "",
        password_confirmation: "",
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post("/activate", {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <Head title="Aktivasi Akun" />

            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
                <section className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
                        <div className="flex size-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                            <KeyRound className="size-6" />
                        </div>

                        <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
                            Aktivasi Akun
                        </h1>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Masukkan ID dan kode aktivasi yang diberikan
                            administrator untuk membuat password akunmu.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="user_code"
                                className="text-xs font-semibold text-slate-700"
                            >
                                ID Pengguna
                            </label>

                            <input
                                id="user_code"
                                value={form.data.user_code}
                                onChange={(event) =>
                                    form.setData(
                                        "user_code",
                                        event.target.value
                                            .toUpperCase()
                                            .replace(/\s/g, ""),
                                    )
                                }
                                placeholder="TCH4272410"
                                maxLength={10}
                                autoComplete="off"
                                className={inputClass}
                            />

                            {form.errors.user_code && (
                                <p className="text-xs text-red-600">
                                    {form.errors.user_code}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="activation_code"
                                className="text-xs font-semibold text-slate-700"
                            >
                                Kode Aktivasi
                            </label>

                            <input
                                id="activation_code"
                                value={form.data.activation_code}
                                onChange={(event) =>
                                    form.setData(
                                        "activation_code",
                                        event.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="A7K9-P2Q4"
                                maxLength={12}
                                autoComplete="off"
                                className={`${inputClass} font-mono tracking-wider`}
                            />

                            {form.errors.activation_code && (
                                <p className="text-xs text-red-600">
                                    {form.errors.activation_code}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="password"
                                className="text-xs font-semibold text-slate-700"
                            >
                                Password Baru
                            </label>

                            <input
                                id="password"
                                type="password"
                                value={form.data.password}
                                onChange={(event) =>
                                    form.setData(
                                        "password",
                                        event.target.value,
                                    )
                                }
                                placeholder="Minimal 8 karakter"
                                autoComplete="new-password"
                                className={inputClass}
                            />

                            {form.errors.password && (
                                <p className="text-xs text-red-600">
                                    {form.errors.password}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="password_confirmation"
                                className="text-xs font-semibold text-slate-700"
                            >
                                Konfirmasi Password
                            </label>

                            <input
                                id="password_confirmation"
                                type="password"
                                value={form.data.password_confirmation}
                                onChange={(event) =>
                                    form.setData(
                                        "password_confirmation",
                                        event.target.value,
                                    )
                                }
                                placeholder="Ulangi password baru"
                                autoComplete="new-password"
                                className={inputClass}
                            />
                        </div>

                        <div className="flex gap-2.5 rounded-lg border border-blue-100 bg-blue-50/70 p-3">
                            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-blue-600" />

                            <p className="text-[11px] leading-relaxed text-blue-800">
                                Kode aktivasi hanya dapat digunakan satu kali
                                dan berlaku selama tujuh hari.
                            </p>
                        </div>

                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                        >
                            {form.processing
                                ? "Mengaktifkan Akun..."
                                : "Aktifkan Akun"}
                        </Button>

                        <div className="text-center">
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-blue-600"
                            >
                                <ArrowLeft className="size-3.5" />
                                Kembali ke Login
                            </Link>
                        </div>
                    </form>
                </section>
            </main>
        </>
    );
}
