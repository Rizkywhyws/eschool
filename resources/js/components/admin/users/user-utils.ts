import type { UserRole } from '@/types/managed-user';

export const ROLE_LABELS: Record<UserRole, string> = {
    guru: 'Guru',
    murid: 'Murid',
};

export const ROLE_TONES: Record<UserRole, string> = {
    guru: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    murid: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
};

export function getStatusLabel(isActive: boolean) {
    return isActive ? 'Aktif' : 'Nonaktif';
}

export function getStatusTone(isActive: boolean) {
    return isActive
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'bg-muted text-muted-foreground';
}

export function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}
