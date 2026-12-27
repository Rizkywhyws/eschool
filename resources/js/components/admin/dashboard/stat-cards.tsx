
import { panel } from '@/components/admin/dashboard/panel';
import { cn } from '@/lib/utils';

export type Stat = {
    label: string;
    value: number;
    note: string;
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
            {stats.map(({ label, value, note }) => (
                <article
                    key={label}
                    className={cn(
                        panel,
                        'flex min-h-30 flex-col justify-between border-slate-200 bg-white p-4 shadow-sm sm:p-5',
                        stats.length % 2 === 1 &&
                            'last:col-span-2 lg:last:col-span-1',
                    )}
                >
                    <div>
                        <h2 className="text-xs font-medium text-slate-500">
                            {label}
                        </h2>

                        <p className="mt-3 text-3xl leading-none font-semibold tracking-tight text-slate-900 tabular-nums">
                            {value.toLocaleString('id-ID')}
                        </p>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-slate-500">
                        {note}
                    </p>
                </article>
            ))}
        </section>
    );
}
