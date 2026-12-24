import { Check, Copy, Printer, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { ROLE_LABELS } from '@/components/admin/users/user-utils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ActivationCard } from '@/types/managed-user';

const PRINT_STYLES = `
@media print {
    @page { size: A4; margin: 12mm; }
    body * { visibility: hidden !important; }
    #activation-cards, #activation-cards * {
        visibility: visible !important;
        color: #0f172a !important;
    }
    #activation-cards {
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 8mm !important;
        width: 100% !important;
        margin: 0 !important;
    }
    .activation-card-item {
        break-inside: avoid;
        page-break-inside: avoid;
        border: 1px solid #cbd5e1 !important;
        background: white !important;
    }
}
`;

type Props = {
    success?: string;
    warning?: string;
    cards: ActivationCard[];
};

export function ActivationNotice({ success, warning, cards }: Props) {
    const [copied, setCopied] = useState(false);

    if (!success && !warning) {
        return null;
    }

    async function copyCards() {
        const content = cards
            .map((card, index) =>
                [
                    `Pengguna ${index + 1}: ${card.name}`,
                    `Peran: ${ROLE_LABELS[card.role]}`,
                    `ID Pengguna: ${card.user_code}`,
                    `Kode Aktivasi: ${card.activation_code}`,
                    `Batas Aktivasi: ${card.expires_at}`,
                ].join('\n'),
            )
            .join('\n\n');

        try {
            await navigator.clipboard.writeText(content);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    }

    return (
        <div
            role="status"
            className={cn(
                'rounded-xl border p-4 text-sm',
                warning
                    ? 'border-amber-500/30 bg-amber-500/10'
                    : 'border-emerald-500/30 bg-emerald-500/10',
            )}
        >
            {success && <p className="font-semibold">{success}</p>}
            {warning && <p className="mt-1">{warning}</p>}

            {cards.length > 0 && (
                <>
                    <style>{PRINT_STYLES}</style>
                    <div
                        id="activation-cards"
                        className="mt-3 grid gap-3 sm:grid-cols-2"
                    >
                        {cards.map((card, index) => (
                            <article
                                key={card.user_code}
                                className="activation-card-item rounded-lg border border-border bg-card p-4"
                            >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="flex items-center gap-2 font-semibold">
                                        <ShieldCheck className="size-4 text-primary" />
                                        SiSekolah
                                    </span>
                                    <span className="text-muted-foreground">
                                        {index + 1}/{cards.length}
                                    </span>
                                </div>
                                <p className="mt-3 font-bold">{card.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {ROLE_LABELS[card.role]}
                                </p>
                                <dl className="mt-3 space-y-2 border-t border-border pt-3">
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            ID Pengguna
                                        </dt>
                                        <dd className="font-mono font-semibold">
                                            {card.user_code}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Kode Aktivasi
                                        </dt>
                                        <dd className="font-mono text-base font-bold tracking-wider">
                                            {card.activation_code}
                                        </dd>
                                    </div>
                                </dl>
                                <p className="mt-3 text-xs text-muted-foreground">
                                    Berlaku sampai {card.expires_at}
                                </p>
                            </article>
                        ))}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => void copyCards()}>
                            {copied ? <Check /> : <Copy />}
                            {copied ? 'Tersalin' : 'Salin Semua'}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.print()}
                        >
                            <Printer />
                            Cetak Semua Kartu
                        </Button>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                        Simpan atau cetak seluruh kartu sekarang. Kode aktivasi
                        hanya dapat digunakan satu kali dan tidak akan
                        ditampilkan kembali.
                    </p>
                </>
            )}
        </div>
    );
}