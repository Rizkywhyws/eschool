
type Props = {
    total: number;
    processed: number;
    pending: number;
    excluded: number;
};

export function PromotionSummary({
    total,
    processed,
    pending,
    excluded,
}: Props) {
    const items = [
        {
            label: 'Total Murid',
            value: total,
            className: 'text-slate-900',
        },
        {
            label: 'Sudah Diproses',
            value: processed,
            className: 'text-emerald-700',
        },
        {
            label: 'Belum Diproses',
            value: pending,
            className: 'text-blue-700',
        },
        {
            label: 'Dikecualikan',
            value: excluded,
            className: 'text-slate-600',
        },
    ];

    return (
        <section className="space-y-3">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
                Ringkasan Pemrosesan
            </h2>

            <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-slate-200 py-4 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-slate-200">
                {items.map((item) => (
                    <div
                        key={item.label}
                        className="min-w-0 sm:px-5 first:sm:pl-0 last:sm:pr-0"
                    >
                        <p className="text-xs font-medium text-slate-500">
                            {item.label}
                        </p>

                        <p
                            className={`mt-1.5 text-2xl font-semibold tracking-tight tabular-nums ${item.className}`}
                        >
                            {item.value.toLocaleString('id-ID')}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
