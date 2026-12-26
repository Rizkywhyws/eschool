import type { LucideIcon } from 'lucide-react';
import type { SuccessMessage } from '@/lib/success';

export const CONFIRM_EVENT = 'sisekolah:confirm';

export type VisitCallbacks = {
    preserveScroll: boolean;
    onStart: () => void;
    onSuccess: () => void;
    onError: (errors: Record<string, string>) => void;
    onFinish: () => void;
};

export type ConfirmRequest = {
    title: string;
    description: string;
    confirmText: string;
    tone?: 'danger' | 'success';
    icon?: LucideIcon;
    success?: SuccessMessage;
    onConfirm: (callbacks: VisitCallbacks) => void;
};

export function confirmAction(request: ConfirmRequest) {
    window.dispatchEvent(
        new CustomEvent<ConfirmRequest>(CONFIRM_EVENT, { detail: request }),
    );
}
