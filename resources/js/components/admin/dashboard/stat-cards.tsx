import type { LucideIcon } from 'lucide-react';
import { panel } from '@/components/admin/panel';
import { cn } from '@/lib/utils';

export type Stat = {
    label: string;
    value: number;
    note: string;
    icon: LucideIcon;
    iconClass: string;
    noteClass?: string;
};

export function StatCards({ stats }: { stats: Stat[] }) {
    return (
        <section
            aria-label="Ringkasan statistik"
            className={cn(
                'grid grid-cols-2 gap-3',
                stats.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4',
            )}
        >
            {stats.map(({ label, value, note, icon: Icon, iconClass }) => (
                <article
                    key={label}
                    className={cn(
                        panel,
                        'p-4',
                        stats.length % 2 === 1 &&
                            'last:col-span-2 lg:last:col-span-1',
                    )}
                >
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-xs font-medium text-muted-foreground">
                            {label}
                        </h2>
                        <span
                            className={cn(
                                'flex size-8 shrink-0 items-center justify-center rounded-lg',
                                iconClass,
                            )}
                        >
                            <Icon className="size-4" />
                        </span>
                    </div>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                        {value.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{note}</p>
                </article>
            ))}
        </section>
    );
}
