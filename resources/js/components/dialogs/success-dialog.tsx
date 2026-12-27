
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
        circle: 'bg-emerald-500',
    },
    danger: {
        icon: Trash2,
        circle: 'bg-red-500',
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
            <DialogContent className="w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-3xl border-0 bg-white p-0 text-slate-900 shadow-none ring-0 outline-none sm:max-w-100 [&>button]:hidden">
                <div className="relative flex flex-col items-center px-8 pt-8 pb-7 text-center">
                    <div
                        className={cn(
                            'mb-4 grid size-16 place-items-center rounded-full text-white motion-safe:animate-in motion-safe:duration-500 motion-safe:zoom-in-50',
                            tone.circle,
                        )}
                    >
                        <Icon size={30} strokeWidth={2.5} />
                    </div>

                    <DialogHeader className="items-center gap-2 text-center">
                        <DialogTitle className="text-[23px] font-bold tracking-tight text-slate-900">
                            {message.title}
                        </DialogTitle>

                        <DialogDescription className="max-w-70 text-sm leading-6 text-slate-500">
                            {message.description}
                        </DialogDescription>
                    </DialogHeader>
                </div>
            </DialogContent>
        </Dialog>
    );
}
