import {
    BookOpen,
    ClipboardCheck,
    GraduationCap,
    Users,
} from 'lucide-react';
import type { AuthLayoutProps } from '@/types';

const headline = 'font-semibold tracking-tight';

function BrandIcon() {
    return (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#4778B8] shadow-sm ring-1 ring-white">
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
        <div className="light-only flex h-svh items-center justify-center overflow-hidden bg-white text-slate-900 lg:p-8">
            <div className="grid h-full w-full grid-cols-1 grid-rows-1 overflow-hidden bg-white lg:max-h-180 lg:max-w-6xl lg:grid-cols-2 lg:rounded-3xl lg:shadow-[0_24px_70px_-30px_rgba(30,41,59,0.14)] lg:ring-1 lg:ring-slate-200/70">
                {/* Brand panel */}
                <aside
                    className="relative hidden min-h-0 flex-col gap-8 overflow-y-auto p-9 text-slate-800 lg:flex"
                    style={{
                        background: `
                            radial-gradient(ellipse 90% 75% at 0% 0%, #BFDBFE 0%, rgba(191, 219, 254, 0.55) 38%, transparent 76%),
                            radial-gradient(ellipse 85% 70% at 100% 100%, rgba(191, 219, 254, 0.85) 0%, rgba(191, 219, 254, 0.25) 45%, transparent 78%),
                            #F6FAFF
                        `,
                    }}
                >
                    {/* Brand */}
                    <div className="relative flex items-center gap-3">
                        <BrandIcon />

                        <div>
                            <p className={`${headline} text-lg text-slate-900`}>
                                E-School
                            </p>

                            <p className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-600">
                                Sistem Pembelajaran Digital
                            </p>
                        </div>
                    </div>

                    {/* Main content */}
                    <div className="relative flex flex-1 flex-col items-center justify-center py-5 animate-in duration-500 fade-in-0 slide-in-from-bottom-3 motion-reduce:animate-none">
                        <h2
                            className={`${headline} max-w-md text-center text-[2rem] leading-[1.25] tracking-tight text-slate-900 xl:text-[2.5rem]`}
                        >
                            Satu ruang untuk{' '}
                            <span className="text-[#4778B8]">
                                belajar dan bertumbuh.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-md text-center text-[13px] leading-7 text-slate-600 xl:text-sm">
                            Menghubungkan guru, murid, dan aktivitas
                            pembelajaran dalam satu platform digital.
                        </p>
                    </div>

                    {/* Features */}
                    <div className="relative border-t border-[#4778B8]/20 pt-5">
                        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                            {features.map(({ icon: Icon, label }) => (
                                <div
                                    key={label}
                                    className="flex items-center gap-2"
                                >
                                    <Icon
                                        className="size-4 shrink-0 text-[#4778B8]"
                                        strokeWidth={1.8}
                                    />

                                    <span className="text-xs font-medium text-slate-700">
                                        {label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Form panel */}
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