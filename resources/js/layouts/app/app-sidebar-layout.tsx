
import type { ReactNode } from 'react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

type Props = AppLayoutProps & {
    sidebar?: ReactNode;
    header?: ReactNode;
};

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
    sidebar,
    header,
}: Props) {
    return (
        <AppShell variant="sidebar">
            {sidebar ?? <AppSidebar />}

            <AppContent
                variant="sidebar"
                className="h-svh min-h-0 overflow-hidden md:h-[calc(100svh-1rem)]"
            >
                <div className="shrink-0">
                    {header ?? (
                        <AppSidebarHeader breadcrumbs={breadcrumbs} />
                    )}
                </div>

                <div className="scrollbar-hidden min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
                    {children}
                </div>
            </AppContent>
        </AppShell>
    );
}
