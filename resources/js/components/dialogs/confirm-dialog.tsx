
import { LoaderCircle, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CONFIRM_EVENT } from '@/lib/confirm';
import type { ConfirmRequest, VisitCallbacks } from '@/lib/confirm';
import { showSuccess } from '@/lib/success';
import { cn } from '@/lib/utils';

const TONES = {
    danger: {
        circle: 'bg-red-500',
        button: 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-600',
    },
    success: {
        circle: 'bg-emerald-500',
        button: 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-600',
    },
};

type ConfirmDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    isLoading?: boolean;
    tone?: keyof typeof TONES;
    icon?: LucideIcon;
    onConfirm: () => void;
};

export default function ConfirmDialog({
    open,
    onOpenChange,
    title = 'Hapus data?',
    description,
    confirmText = 'Ya, hapus',
    cancelText = 'Batalkan',
    isLoading = false,
    tone = 'danger',
    icon: Icon = Trash2,
    onConfirm,
}: ConfirmDialogProps) {
    const style = TONES[tone];

    return (
        <AlertDialog
            open={open}
            onOpenChange={(value) => !isLoading && onOpenChange(value)}
        >
            <AlertDialogContent className="gap-0 overflow-hidden rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-[0_24px_80px_rgba(15,23,42,0.14)] ring-1 ring-slate-950/[0.02] sm:max-w-100">
                <div className="px-8 pt-8 pb-7">
                    <AlertDialogHeader className="items-center gap-2 text-center sm:text-center">
                        <div
                            className={cn(
                                'mb-4 grid size-16 place-items-center rounded-full text-white motion-safe:animate-in motion-safe:duration-500 motion-safe:zoom-in-50',
                                style.circle,
                            )}
                        >
                            <Icon className="size-7" />
                        </div>

                        <AlertDialogTitle className="text-[23px] font-bold tracking-tight">
                            {title}
                        </AlertDialogTitle>

                        <AlertDialogDescription className="max-w-70 text-sm leading-6 text-slate-500">
                            {description}
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="mt-7 grid grid-cols-2 gap-2 sm:grid">
                        <AlertDialogCancel
                            disabled={isLoading}
                            className="mt-0 h-11 rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                        >
                            {cancelText}
                        </AlertDialogCancel>

                        <AlertDialogAction
                            disabled={isLoading}
                            onClick={(event) => {
                                event.preventDefault();
                                onConfirm();
                            }}
                            className={cn(
                                'h-11 rounded-xl text-white',
                                style.button,
                            )}
                        >
                            {isLoading && (
                                <LoaderCircle className="size-4 animate-spin" />
                            )}
                            {confirmText}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export function GlobalConfirmDialog() {
    const [request, setRequest] = useState<ConfirmRequest | null>(null);
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const show = (event: Event) => {
            setRequest((event as CustomEvent<ConfirmRequest>).detail);
            setOpen(true);
        };

        window.addEventListener(CONFIRM_EVENT, show);

        return () => window.removeEventListener(CONFIRM_EVENT, show);
    }, []);

    if (!request) {
        return null;
    }

    const callbacks: VisitCallbacks = {
        preserveScroll: true,
        onStart: () => setIsLoading(true),
        onSuccess: () => {
            setOpen(false);

            if (request.success) {
                showSuccess(request.success);
            }
        },
        onError: (errors) =>
            toast.error(Object.values(errors)[0] ?? 'Aksi gagal diproses.'),
        onFinish: () => setIsLoading(false),
    };

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            title={request.title}
            description={request.description}
            confirmText={request.confirmText}
            tone={request.tone}
            icon={request.icon}
            isLoading={isLoading}
            onConfirm={() => request.onConfirm(callbacks)}
        />
    );
}
