import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

export function TeacherPage({
    title,
    description,
    actions,
    children,
}: {
    title: string;
    description: string;
    actions?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div className="theme-biru -m-4 flex min-h-[calc(100svh-5rem)] min-w-0 flex-1 flex-col gap-5 bg-[#F8FAFC] p-4 font-sans text-foreground md:-m-6 md:p-6">
            <Head title={title} />
            <header className="flex flex-col justify-between gap-4 px-1 py-1 sm:flex-row sm:items-center">
                <div className="min-w-0">
                    <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-900 md:text-3xl">
                        {title}
                    </h1>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
                        {description}
                    </p>
                </div>
                {actions && (
                    <div className="flex shrink-0 flex-wrap gap-2">
                        {actions}
                    </div>
                )}
            </header>
            {children ?? (
                <section className="flex min-h-48 items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center">
                    <p className="max-w-md text-sm leading-relaxed text-slate-500">
                        Data dan aksi untuk halaman ini akan tersedia saat
                        workflow Guru terhubung ke backend.
                    </p>
                </section>
            )}
        </div>
    );
}
