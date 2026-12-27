
export type PromotionAction =
    | 'promote'
    | 'repeat'
    | 'transfer'
    | 'graduate'
    | 'exclude';

export type PromotionStatus =
    | 'unassigned'
    | 'incomplete'
    | 'ready'
    | 'excluded'
    | 'processed';

export type PromotionStudent = {
    id: number;
    name: string;
    nis: string;
    action: PromotionAction | null;
    targetClass: string;
};

export type PromotionStudentView = PromotionStudent & {
    status: PromotionStatus;
};

export const PROMOTION_ACTION_LABELS: Record<
    PromotionAction,
    string
> = {
    promote: 'Naik Kelas',
    repeat: 'Tinggal Kelas',
    transfer: 'Pindah Kelas',
    graduate: 'Lulus',
    exclude: 'Tidak Diproses',
};
