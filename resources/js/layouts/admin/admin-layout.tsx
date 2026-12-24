import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { AdminHeader } from '@/layouts/admin/admin-header';
import { AdminSidebar } from '@/layouts/admin/admin-sidebar';
import type { AppLayoutProps } from '@/types';

export default function AdminLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppSidebarLayout
            sidebar={<AdminSidebar />}
            header={<AdminHeader breadcrumbs={breadcrumbs} />}
        >
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
                {children}
            </div>
        </AppSidebarLayout>
    );
}
