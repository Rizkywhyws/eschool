import { Head } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
    title: string;
    description: string;
    eyebrow: string;
    icon: LucideIcon;
    actions?: ReactNode;
    children: ReactNode;
};

export function AdminPage({
    title,
    description,
    eyebrow,
    icon: Icon,
    actions,
    children,
}: Props) {
    return (
        <div className="theme-biru -m-4 flex min-h-[calc(100svh-5rem)] min-w-0 flex-1 flex-col gap-4 bg-gradient-to-br from-slate-50 via-slate-50 to-blue-100/60 p-4 text-foreground md:-m-6 md:gap-5 md:p-6 dark:from-transparent dark:via-transparent dark:to-blue-500/10">
            <Head title={title} />

            <section className="relative overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-br from-card via-card to-primary/5 p-5 md:p-6">
                <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-primary/5 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        <div className="mb-2.5 flex items-center gap-2">
                            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                                <Icon className="size-4" />
                            </span>
                            <span className="text-[11px] font-semibold tracking-[0.12em] text-primary uppercase">
                                {eyebrow}
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                            {title}
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    {actions && (
                        <div className="flex shrink-0 flex-wrap gap-2">
                            {actions}
                        </div>
                    )}
                </div>
            </section>

            {children}
        </div>
    );
}
