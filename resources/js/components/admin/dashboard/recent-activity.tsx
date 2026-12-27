import { Activity } from 'lucide-react';

import { panel } from '@/components/admin/dashboard/panel';

export type ActivityItem = {
    id: number;
    text: string;
    subject: string;
    meta: string;
};

export function RecentActivity({
    activities,
}: {
    activities: ActivityItem[];
}) {
    return (
        <section
            aria-labelledby="recent-activity-title"
            className={`${panel} flex min-w-0 flex-col p-5 xl:col-span-5`}
        >
            <header className="mb-1 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="min-w-0">
                    <h2
                        id="recent-activity-title"
                        className="text-base font-semibold tracking-tight text-slate-900"
                    >
                        Aktivitas Terbaru
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-500">
                        Aktivitas pengguna SiSekolah.
                    </p>
                </div>
            </header>

            {activities.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                    {activities.map(({ id, text, subject, meta }) => (
                        <li key={id} className="py-4 first:pt-3 last:pb-0">
                            <p className="text-sm leading-relaxed text-slate-600">
                                {text}{' '}
                                <span className="font-medium text-slate-900">
                                    {subject}
                                </span>
                            </p>

                            <p className="mt-1.5 text-xs leading-5 text-slate-500">
                                {meta}
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-1 items-center justify-center py-10">
                    <p className="text-sm text-slate-500">
                        Belum ada aktivitas terbaru.
                    </p>
                </div>
            )}
        </section>
    );
}
