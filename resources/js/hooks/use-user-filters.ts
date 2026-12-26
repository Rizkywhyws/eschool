import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export type UserFilterValues = {
    search: string;
    role: string;
    status: string;
};

function toQuery({ search, role, status }: UserFilterValues) {
    return {
        search: search.trim() || undefined,
        role: role === 'all' ? undefined : role,
        status: status === 'all' ? undefined : status,
    };
}

export function useUserFilters(initial: UserFilterValues) {
    const [values, setValues] = useState<UserFilterValues>({
        search: initial.search ?? '',
        role: ['guru', 'murid'].includes(initial.role) ? initial.role : 'all',
        status: ['active', 'inactive'].includes(initial.status)
            ? initial.status
            : 'all',
    });
    const firstRender = useRef(true);
    const { search, role, status } = values;

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timeout = window.setTimeout(() => {
            router.get('/admin/users', toQuery({ search, role, status }), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 350);

        return () => window.clearTimeout(timeout);
    }, [search, role, status]);

    const goToPage = (page: number) => {
        router.get(
            '/admin/users',
            { page, ...toQuery(values) },
            { preserveState: true, preserveScroll: true },
        );
    };

    return { values, setValues, goToPage };
}
