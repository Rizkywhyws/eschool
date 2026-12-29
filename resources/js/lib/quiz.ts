import { toast } from 'sonner';

import type { VisitCallbacks } from '@/lib/confirm';
import type { QuestionType } from '@/types/quiz';

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
    single_choice: 'Pilihan tunggal',
    multiple_choice: 'Pilihan ganda',
    essay: 'Esai',
};

export const PANEL = 'rounded-xl border border-slate-200 bg-white';

export const FIELD =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400';

export function formatDateTime(iso: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(iso));
}

export function toLocalInput(iso: string | undefined): string {
    if (!iso) {
        return '';
    }

    const date = new Date(iso);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);

    return local.toISOString().slice(0, 16);
}

export function toIso(local: string): string {
    return local ? new Date(local).toISOString() : '';
}

export function withErrorToast(callbacks: VisitCallbacks): VisitCallbacks {
    return {
        ...callbacks,
        onError: (errors) => {
            callbacks.onError(errors);
            toast.error(Object.values(errors)[0] ?? 'Aksi gagal diproses.');
        },
    };
}
