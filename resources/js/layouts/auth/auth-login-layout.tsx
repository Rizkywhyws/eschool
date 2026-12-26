import {
    ArrowUpRight,
    BookOpen,
    ClipboardCheck,
    GraduationCap,
    Users,
} from 'lucide-react';
import type { AuthLayoutProps } from '@/types';

const headline = 'font-semibold tracking-tight';

function BrandIcon() {
    return (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 text-white shadow-lg ring-1 shadow-blue-600/30 ring-white/20">
            <GraduationCap className="size-5.5" strokeWidth={2} />
        </span>
    );
}

const features = [
    { icon: BookOpen, label: 'Materi belajar' },
    { icon: ClipboardCheck, label: 'Tugas & nilai' },
    { icon: Users, label: 'Manajemen kelas' },
];

export default function LoginLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="light-only flex h-svh items-center justify-center overflow-hidden bg-slate-100 bg-[radial-gradient(circle_at_top_right,#dbeafe,transparent_45%),radial-gradient(circle_at_bottom_left,#e0e7ff,transparent_40%)] text-slate-900 lg:p-8">
            <div className="grid h-full w-full grid-cols-1 grid-rows-1 overflow-hidden bg-white lg:max-h-180 lg:max-w-6xl lg:grid-cols-2 lg:rounded-3xl lg:shadow-[0_30px_80px_-25px_rgba(30,64,175,0.3)] lg:ring-1 lg:ring-slate-200/70">
                <aside className="scrollbar-hidden relative hidden min-h-0 flex-col justify-between gap-6 overflow-y-auto bg-linear-to-br from-[#0f1f4d] via-[#172f72] to-[#1d4ed8] p-9 text-white lg:flex">
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="absolute top-1/4 -right-20 size-80 rounded-full border border-white/10" />
                        <div className="absolute top-[29%] -right-8 size-56 rounded-full border border-white/10" />
                        <div className="absolute -bottom-25 -left-32 size-80 rounded-full border border-white/10" />
                    </div>

                    <div className="relative flex items-center gap-3">
                        <BrandIcon />
                        <div>
                            <p className={`${headline} text-lg`}>SiSekolah</p>
                            <p className="mt-0.5 text-[11px] font-medium text-blue-200/80">
                                Sistem Pembelajaran Digital
                            </p>
                        </div>
                    </div>

                    <div className="relative animate-in duration-500 fade-in-0 slide-in-from-bottom-3 motion-reduce:animate-none">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium text-blue-50">
                            <span className="size-1.5 rounded-full bg-sky-300" />
                            Satu platform untuk pendidikan
                        </div>

                        <h2
                            className={`${headline} text-3xl leading-tight xl:text-4xl`}
                        >
                            Belajar, mengajar, dan{' '}
                            <span className="text-sky-300">berkembang</span>{' '}
                            dalam satu platform.
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-blue-100/80">
                            Kelola aktivitas akademik dengan lebih mudah. Akses
                            materi pembelajaran, tugas, nilai, dan informasi
                            kelas dalam satu tempat.
                        </p>

                        <div className="mt-7 grid grid-cols-3 gap-3">
                            {features.map(({ icon: Icon, label }) => (
                                <div
                                    key={label}
                                    className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/6 p-3 transition-colors hover:bg-white/12"
                                >
                                    <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-sky-200">
                                        <Icon
                                            className="size-4.75"
                                            strokeWidth={1.8}
                                        />
                                    </span>
                                    <span className="text-xs font-medium text-blue-50">
                                        {label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <footer className="relative flex items-center justify-between border-t border-white/15 pt-4 text-[11px] font-medium text-blue-200/70">
                        <span>SiSekolah Digital Platform</span>
                        <span className="flex items-center gap-1">
                            Learn better
                            <ArrowUpRight className="size-3" />
                        </span>
                    </footer>
                </aside>

                <main className="scrollbar-hidden flex min-h-0 justify-center overflow-y-auto px-6 py-6 sm:px-10">
                    <div className="my-auto flex h-fit w-full max-w-95 animate-in flex-col gap-6 duration-500 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none">
                        <div className="flex items-center gap-3 lg:hidden">
                            <BrandIcon />
                            <div>
                                <p className={`${headline} text-base`}>
                                    SiSekolah
                                </p>
                                <p className="text-[10px] text-slate-500">
                                    Sistem Pembelajaran Digital
                                </p>
                            </div>
                        </div>

                        <div>
                            <div className="mb-7">
                                <h1
                                    className={`${headline} text-2xl text-slate-900`}
                                >
                                    {title}
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    {description}
                                </p>
                            </div>

                            {children}
                        </div>

                        <p className="text-center text-xs text-slate-500">
                            Belum memiliki akun? Hubungi Admin sekolah.
                        </p>
                    </div>
                </main>
            </div>
        </div>
    );
}
