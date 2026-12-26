import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';

import { ROLE_LABELS } from '@/components/admin/users/user-utils';
import { Button } from '@/components/ui/button';
import type { ActivationCard } from '@/types/managed-user';

type Props = {
    success?: string;
    warning?: string;
    cards: ActivationCard[];
};

function escapeCsv(value: unknown): string {
    let text =
        value === null || value === undefined
            ? ''
            : typeof value === 'string' ||
                typeof value === 'number' ||
                typeof value === 'boolean'
              ? String(value)
              : '';

    if (/^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

export function ActivationNotice({ success, warning, cards }: Props) {
    const [copied, setCopied] = useState(false);

    if (!success && !warning) {
        return null;
    }

    async function copyCards() {
        const content = cards
            .map((card) =>
                [
                    card.name,
                    card.user_code,
                    card.activation_code,
                    card.expires_at,
                ].join(' | '),
            )
            .join('\n');

        try {
            await navigator.clipboard.writeText(content);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    }

    function exportCards() {
        if (cards.length === 0) return;

        const headers = [
            'Nama',
            'Peran',
            'ID Pengguna',
            'Kode Aktivasi',
            'Berlaku Sampai',
        ];

        const rows = cards.map((card) => [
            card.name,
            ROLE_LABELS[card.role],
            card.user_code,
            card.activation_code,
            card.expires_at,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCsv).join(';'))
            .join('\r\n');

        const blob = new Blob(['\uFEFF' + csv], {
            type: 'text/csv;charset=utf-8;',
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `kartu-aktivasi-sisekolah-${new Date()
            .toISOString()
            .slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <div
            role="status"
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm"
        >
            {success && <p className="font-semibold">{success}</p>}

            {warning && <p className="mt-1">{warning}</p>}

            {cards.length > 0 && (
                <>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Kode aktivasi hanya ditampilkan sekali. Unduh atau salin
                        data sebelum meninggalkan halaman.
                    </p>

                    <div className="mt-3 max-h-64 overflow-auto rounded-xl border border-border bg-card">
                        <table className="w-full min-w-xl text-left text-xs">
                            <thead className="sticky top-0 bg-muted text-muted-foreground">
                                <tr>
                                    {[
                                        'Nama',
                                        'Peran',
                                        'ID Pengguna',
                                        'Kode Aktivasi',
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            className="px-3 py-2 font-semibold"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border">
                                {cards.map((card) => (
                                    <tr key={card.user_code}>
                                        <td className="px-3 py-2 font-medium">
                                            {card.name}
                                        </td>

                                        <td className="px-3 py-2">
                                            {ROLE_LABELS[card.role]}
                                        </td>

                                        <td className="px-3 py-2 font-mono">
                                            {card.user_code}
                                        </td>

                                        <td className="px-3 py-2 font-mono font-bold">
                                            {card.activation_code}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                        <Button size="sm" onClick={exportCards}>
                            <Download />
                            Export Excel
                        </Button>

                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void copyCards()}
                        >
                            {copied ? <Check /> : <Copy />}
                            {copied ? 'Tersalin' : 'Salin Semua'}
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}
