export type UserRole = 'guru' | 'murid';
export type IdentityKey =
    | 'nip'
    | 'nis'
    | 'nisn'
    | 'phone'
    | 'address'
    | 'major';

export type ManagedUser = {
    id: number;
    user_code: string;
    name: string;
    email: string;
    role: UserRole;
    is_active: boolean;
    activated_at: string | null;
    created_at: string;
    profile: Partial<Record<IdentityKey, string | null>> | null;
};

export type PaginatedUsers = {
    data: ManagedUser[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

export type ActivationCard = {
    name: string;
    role: UserRole;
    user_code: string;
    activation_code: string;
    expires_at: string;
};

export type UserStats = {
    total: number;
    guru: number;
    murid: number;
    active: number;
};

export type UserFormData = {
    name: string;
    email: string;
    role: UserRole;
} & Record<IdentityKey, string>;
