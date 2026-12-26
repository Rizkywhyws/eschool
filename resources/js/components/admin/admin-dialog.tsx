import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogDescription,
    DialogHeader,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    description: ReactNode;
    onClose: () => void;
    children: ReactNode;
    className?: string;
    /** Selama true, modal tidak bisa ditutup. */
    busy?: boolean;
};

export function AdminDialog({
    title,
    description,
    onClose,
    children,
    className,
    busy = false,
}: Props) {
    const [opener] = useState(() => document.activeElement);

    return (
        <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
            <DialogPortal>
                <DialogOverlay className="bg-black/50 backdrop-blur-sm motion-reduce:animate-none" />
                <DialogPrimitive.Content
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();

                        if (opener instanceof HTMLElement) {
                            opener.focus();
                        }
                    }}
                    className={cn(
                        'theme-biru fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 animate-in flex-col gap-5 overflow-y-auto rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg fade-in-0 motion-reduce:animate-none',
                        className,
                    )}
                >
                    <DialogHeader className="pr-10 text-left">
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>{description}</DialogDescription>
                    </DialogHeader>
                    {children}
                    <DialogPrimitive.Close asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute top-3 right-3"
                            aria-label="Tutup dialog"
                            disabled={busy}
                        >
                            <X />
                        </Button>
                    </DialogPrimitive.Close>
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}
