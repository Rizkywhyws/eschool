import { Link, usePage } from '@inertiajs/react';
import { ClipboardCheck, GraduationCap, LayoutDashboard } from 'lucide-react';

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';

const items = [
    { title: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
    { title: 'Kuis', href: '/student/quizzes', icon: ClipboardCheck },
];

export function StudentSidebar() {
    const { url } = usePage();
    const { setOpenMobile } = useSidebar();
    const pathname = url.split('?')[0];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-slate-100 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/student/dashboard">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white group-data-[collapsible=icon]:size-8">
                                    <GraduationCap className="size-5" />
                                </span>
                                <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="text-sm font-bold text-slate-900">
                                        E-School
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                        Ruang Murid
                                    </span>
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <nav aria-label="Navigasi Murid">
                    <SidebarGroup>
                        <SidebarMenu className="gap-1">
                            {items.map(({ title, href, icon: Icon }) => {
                                const active =
                                    pathname === href ||
                                    pathname.startsWith(`${href}/`);

                                return (
                                    <SidebarMenuItem key={href}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={active}
                                            tooltip={{ children: title }}
                                            className="h-10 rounded-lg px-3 text-[13px] font-medium text-slate-600 hover:text-blue-700 data-[active=true]:bg-blue-50 data-[active=true]:font-semibold data-[active=true]:text-blue-700"
                                        >
                                            <Link
                                                href={href}
                                                aria-current={
                                                    active ? 'page' : undefined
                                                }
                                                onClick={() =>
                                                    setOpenMobile(false)
                                                }
                                            >
                                                <Icon />
                                                <span>{title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                </nav>
            </SidebarContent>
        </Sidebar>
    );
}
