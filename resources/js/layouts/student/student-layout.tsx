import { AdminHeader } from '@/layouts/admin/admin-header';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { StudentSidebar } from '@/layouts/student/student-sidebar';
import type { AppLayoutProps } from '@/types';

export default function StudentLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppSidebarLayout
            sidebar={<StudentSidebar />}
            header={<AdminHeader breadcrumbs={breadcrumbs} />}
        >
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
                {children}
            </div>
        </AppSidebarLayout>
    );
}
