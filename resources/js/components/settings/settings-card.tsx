import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
    title: string;
    description: string;
    icon?: LucideIcon;
    children: ReactNode;
};

export function SettingsCard({
    title,
    description,
    icon: Icon,
    children,
}: Props) {
    return (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-xs md:p-6">
            <header className="mb-6 flex items-center gap-3">
                {Icon && (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <Icon className="size-5" />
                    </span>
                )}
                <div>
                    <h2 className="font-bold tracking-tight">{title}</h2>
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
            </header>
            {children}
        </section>
    );
}
