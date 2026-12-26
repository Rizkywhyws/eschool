import type { IdentityKey, UserFormData, UserRole } from '@/types/managed-user';

type IdentityField = {
    key: IdentityKey;
    label: string;
    maxLength: number;
    pattern?: string;
    required?: boolean;
};

const PHONE: IdentityField = {
    key: 'phone',
    label: 'Nomor telepon',
    maxLength: 20,
};

export const IDENTITY_FIELDS: Record<UserRole, IdentityField[]> = {
    guru: [
        {
            key: 'nip',
            label: 'NIP (opsional, 18 digit)',
            maxLength: 18,
            pattern: '\\d{18}',
        },
        PHONE,
        { key: 'address', label: 'Alamat', maxLength: 255 },
    ],
    murid: [
        { key: 'nis', label: 'NIS', maxLength: 20, required: true },
        {
            key: 'nisn',
            label: 'NISN (10 digit)',
            maxLength: 10,
            pattern: '\\d{10}',
            required: true,
        },
        PHONE,
        { key: 'major', label: 'Jurusan', maxLength: 100 },
    ],
};

export const EMPTY_IDENTITY: Record<IdentityKey, string> = {
    nip: '',
    nis: '',
    nisn: '',
    phone: '',
    address: '',
    major: '',
};

export function toPayload(data: UserFormData) {
    return {
        name: data.name,
        email: data.email,
        role: data.role,
        ...Object.fromEntries(
            IDENTITY_FIELDS[data.role].map(({ key }) => [key, data[key]]),
        ),
    };
}
