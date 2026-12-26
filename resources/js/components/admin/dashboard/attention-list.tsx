import { Link } from '@inertiajs/react';
import { ArrowRight, UserX } from 'lucide-react';
import { panel } from '@/components/admin/dashboard/panel';
import { cn } from '@/lib/utils';

export function AttentionList({ inactiveCount }: { inactiveCount: number }) {
    return (
        <section className={cn(panel, 'p-5')}>
            <h2 className="font-bold text-slate-900">Perlu Ditindaklanjuti</h2>

            {inactiveCount === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                    Tidak ada yang perlu ditindaklanjuti.
                </p>
            ) : (
                <Link
                    href="/admin/users?status=inactive"
                    className="mt-3 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 transition-colors hover:bg-amber-100"
                >
                    <UserX className="size-5 text-amber-600" />
                    <span className="text-sm text-slate-700">
                        <strong>{inactiveCount}</strong> akun nonaktif
                    </span>
                    <ArrowRight className="ml-auto size-4 text-amber-600" />
                </Link>
            )}
        </section>
    );
}
