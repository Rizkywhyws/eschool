import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { AdminHeader } from '@/layouts/admin/admin-header';
import { TeacherSidebar } from '@/layouts/teacher/teacher-sidebar';
import type { AppLayoutProps } from '@/types';

export default function TeacherLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppSidebarLayout
            sidebar={<TeacherSidebar />}
            header={<AdminHeader breadcrumbs={breadcrumbs} />}
        >
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
                {children}
            </div>
        </AppSidebarLayout>
    );
}
