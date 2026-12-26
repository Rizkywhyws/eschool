import { Activity } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { panel } from '@/components/admin/dashboard/panel';

export type ActivityItem = {
    id: number;
    text: string;
    subject: string;
    meta: string;
    icon: LucideIcon;
    color: string;
};

export function RecentActivity({ activities }: { activities: ActivityItem[] }) {
    return (
        <section className={`${panel} flex flex-col p-5 xl:col-span-5`}>
            <header className="mb-4 flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                    <Activity className="size-5" />
                </span>

                <div>
                    <span className="text-[10px] font-semibold tracking-wider text-blue-700 uppercase">
                        Pembaruan
                    </span>

                    <h2 className="text-base font-bold tracking-tight text-slate-900">
                        Aktivitas Terbaru
                    </h2>

                    <p className="text-xs text-slate-500">
                        Aktivitas pengguna SiSekolah.
                    </p>
                </div>
            </header>

            <ul className="flex flex-col">
                {activities.map(
                    ({ id, text, subject, meta, icon: Icon, color }) => (
                        <li
                            key={id}
                            className="group relative flex gap-3 pb-2 last:pb-0"
                        >
                            <span className="absolute top-12 bottom-0 left-[1.625rem] w-px bg-slate-200 group-last:hidden" />

                            <div className="flex w-full gap-3 rounded-xl p-2 transition-colors hover:bg-slate-50">
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${color}`}
                                >
                                    <Icon
                                        className="size-4"
                                        strokeWidth={1.9}
                                    />
                                </span>

                                <div className="min-w-0 flex-1">
                                    <p className="text-xs leading-relaxed text-slate-600">
                                        {text}{' '}
                                        <span className="font-semibold text-slate-900">
                                            {subject}
                                        </span>
                                    </p>

                                    <p className="mt-1 text-[11px] text-slate-400">
                                        {meta}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ),
                )}
            </ul>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3">
                <div>
                    <p className="text-xs font-semibold text-slate-700">
                        Aktivitas pembelajaran
                    </p>

                    <p className="mt-0.5 text-[11px] text-slate-500">
                        Ringkasan aktivitas terbaru
                    </p>
                </div>

                <Activity className="size-4 text-blue-600" />
            </div>
        </section>
    );
}
