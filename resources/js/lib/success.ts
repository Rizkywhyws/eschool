export const SUCCESS_EVENT = 'sisekolah:success';

export type SuccessMessage = {
    title: string;
    description: string;
    badge?: string;
    footer?: string;
    tone?: 'success' | 'danger';
};

export function showSuccess(message: SuccessMessage) {
    window.dispatchEvent(
        new CustomEvent<SuccessMessage>(SUCCESS_EVENT, { detail: message }),
    );
}
