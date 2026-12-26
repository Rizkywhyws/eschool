import { Check, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { SUCCESS_EVENT } from '@/lib/success';
import type { SuccessMessage } from '@/lib/success';
import { cn } from '@/lib/utils';

const TONES = {
    success: {
        icon: Check,
        bar: 'from-emerald-400 via-teal-500 to-blue-500',
        halo: 'bg-emerald-50 ring-emerald-50/70',
        circle: 'bg-emerald-500 shadow-emerald-500/25',
        badge: 'bg-emerald-50 text-emerald-700',
    },
    danger: {
        icon: Trash2,
        bar: 'from-red-400 via-rose-500 to-orange-400',
        halo: 'bg-red-50 ring-red-50/70',
        circle: 'bg-red-500 shadow-red-500/25',
        badge: 'bg-red-50 text-red-700',
    },
};

export default function SuccessDialog() {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState<SuccessMessage | null>(null);

    useEffect(() => {
        const show = (event: Event) => {
            setMessage((event as CustomEvent<SuccessMessage>).detail);
            setOpen(true);
        };

        window.addEventListener(SUCCESS_EVENT, show);

        return () => window.removeEventListener(SUCCESS_EVENT, show);
    }, []);

    useEffect(() => {
        if (!open) {
            return;
        }

        const timer = window.setTimeout(() => setOpen(false), 2000);

        return () => window.clearTimeout(timer);
    }, [open, message]);

    if (!message) {
        return null;
    }

    const tone = TONES[message.tone ?? 'success'];
    const Icon = tone.icon;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:max-w-100 [&>button]:hidden">
                <div className="relative flex flex-col items-center px-8 pt-10 pb-9 text-center">
                    <div
                        className={cn(
                            'absolute inset-x-0 top-0 h-1.5 bg-linear-to-r',
                            tone.bar,
                        )}
                    />

                    <div
                        className={cn(
                            'mb-6 grid size-20 place-items-center rounded-full ring-8 motion-safe:animate-in motion-safe:duration-500 motion-safe:zoom-in-50',
                            tone.halo,
                        )}
                    >
                        <div
                            className={cn(
                                'grid size-14 place-items-center rounded-full text-white shadow-lg',
                                tone.circle,
                            )}
                        >
                            <Icon size={30} strokeWidth={2.5} />
                        </div>
                    </div>

                    <span
                        className={cn(
                            'mb-3 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase',
                            tone.badge,
                        )}
                    >
                        {message.badge ?? 'Berhasil'}
                    </span>

                    <DialogHeader className="items-center gap-2 text-center">
                        <DialogTitle className="text-[23px] font-bold tracking-tight text-slate-900">
                            {message.title}
                        </DialogTitle>
                        <DialogDescription className="max-w-70 text-sm leading-6 text-slate-500">
                            {message.description}
                        </DialogDescription>
                    </DialogHeader>

                    {message.footer && (
                        <p className="mt-7 rounded-full bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500">
                            {message.footer}
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
