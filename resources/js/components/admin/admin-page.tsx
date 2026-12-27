
import { Head } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
    title: string;
    description: ReactNode;
    eyebrow?: string;
    icon?: LucideIcon;
    actions?: ReactNode;
    children: ReactNode;
    headerVariant?: 'card' | 'plain';
    titleWeight?: 'semibold' | 'bold';
};

export function AdminPage({
    title,
    description,
    eyebrow,
    icon: Icon,
    actions,
    children,
    headerVariant = 'card',
    titleWeight = 'semibold',
}: Props) {
    return (
        <div className="theme-biru font-sans -m-4 flex min-h-[calc(100svh-5rem)] min-w-0 flex-1 flex-col gap-4 bg-[#F8FAFC] p-4 text-foreground md:-m-6 md:gap-5 md:p-6">
            <Head title={title} />

            <section
                className={
                    headerVariant === 'plain'
                        ? 'px-1 py-1'
                        : 'rounded-xl border border-slate-200/80 bg-white p-5 md:p-6'
                }
            >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        {(Icon || eyebrow) && (
                            <div className="mb-2.5 flex items-center gap-2">
                                {Icon && (
                                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                                        <Icon className="size-4" />
                                    </span>
                                )}

                                {eyebrow && (
                                    <span className="text-xs font-medium tracking-wide text-primary">
                                        {eyebrow}
                                    </span>
                                )}
                            </div>
                        )}

                        <h1
                            className={`text-2xl leading-tight tracking-tight text-slate-900 md:text-3xl ${
                                titleWeight === 'bold'
                                    ? 'font-bold'
                                    : 'font-semibold'
                            }`}
                        >
                            {title}
                        </h1>

                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed font-normal text-slate-500">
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
