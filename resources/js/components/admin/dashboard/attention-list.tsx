
import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, UserX } from 'lucide-react';

export function AttentionList({
    inactiveCount,
}: {
    inactiveCount: number;
}) {
    return (
        <section className="flex flex-col gap-3 border-y border-slate-200 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h2 className="text-sm font-semibold text-slate-900">
                    Perlu Ditindaklanjuti
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                    Informasi yang memerlukan perhatian administrator.
                </p>
            </div>

            {inactiveCount === 0 ? (
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    Tidak ada yang perlu ditindaklanjuti.
                </div>
            ) : (
                <Link
                    href="/admin/users?status=inactive"
                    className="group inline-flex items-center gap-2 self-start rounded-md text-sm font-medium text-slate-700 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:self-auto"
                >
                    <UserX className="size-4 text-amber-600" />

                    <span>
                        <strong className="font-semibold tabular-nums">
                            {inactiveCount.toLocaleString('id-ID')}
                        </strong>{' '}
                        akun nonaktif
                    </span>

                    <ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                </Link>
            )}
        </section>
    );
}
