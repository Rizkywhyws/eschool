import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpCircle,
    BookOpen,
    Calendar,
    CalendarDays,
    ClipboardList,
    GraduationCap,
    LayoutDashboard,
    School,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';

type AdminNavItem = {
    title: string;
    icon: LucideIcon;
    href?: string;
};

const navGroups: { label?: string; items: AdminNavItem[] }[] = [
    {
        items: [
            {
                title: 'Dashboard',
                icon: LayoutDashboard,
                href: '/admin/dashboard',
            },
        ],
    },
    {
        label: 'Manajemen',
        items: [
            {
                title: 'Manajemen Pengguna',
                icon: Users,
                href: '/admin/users',
            },
            {
                title: 'Manajemen Kelas',
                icon: School,
                href: '/admin/classes',
            },
            {
                title: 'Mata Pelajaran',
                icon: BookOpen,
                href: '/admin/courses',
            },
            {
                title: 'Penugasan Guru',
                icon: ClipboardList,
                href: '/admin/assignments',
            },
        ],
    },
    {
        label: 'Akademik',
        items: [
            {
                title: 'Tahun Ajaran',
                icon: CalendarDays,
                href: '/admin/academicYear',
            },
            {
                title: 'Kenaikan Kelas',
                icon: ArrowUpCircle,
                href: '/admin/promotions',
            },
            {
                title: 'Jadwal Pelajaran',
                icon: Calendar,
                href: '/admin/schedules',
            },
        ],
    },
];

const itemClass =
    'relative h-10 rounded-lg px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-700 data-[active=true]:bg-blue-50 data-[active=true]:font-semibold data-[active=true]:text-blue-700 data-[active=true]:before:absolute data-[active=true]:before:inset-y-2 data-[active=true]:before:left-0 data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-full data-[active=true]:before:bg-blue-600';

export function AdminSidebar() {
    const { url } = usePage();
    const { setOpenMobile } = useSidebar();
    const currentPath = url.split('?')[0];
    const currentParams = new URLSearchParams(url.split('?')[1] ?? '');
    const isActive = (href: string) => {
        const [path, query = ''] = href.split('?');
        const matchesPath =
            currentPath === path || currentPath.startsWith(`${path}/`);
        if (!matchesPath) return false;
        const expectedRole = new URLSearchParams(query).get('role');
        if (expectedRole) {
            return currentParams.get('role') === expectedRole;
        }

        return true;
    };

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="**:data-[sidebar=sidebar]:overflow-hidden **:data-[sidebar=sidebar]:rounded-xl **:data-[sidebar=sidebar]:border **:data-[sidebar=sidebar]:border-sidebar-border"
        >
            <SidebarHeader className="border-b border-slate-100 px-3 py-4 group-data-[collapsible=icon]:px-0">
                <SidebarMenu>
                    <SidebarMenuItem className="flex justify-center">
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-12 rounded-xl hover:bg-slate-50"
                        >
                            <Link href="/admin/dashboard">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20 group-data-[collapsible=icon]:size-8">
                                    <GraduationCap className="size-5" />
                                </span>

                                <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="text-sm font-bold tracking-tight text-slate-900">
                                        E-School
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                        Administrasi
                                    </span>
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-2 px-2 py-4 group-data-[collapsible=icon]:px-0">
                <nav aria-label="Navigasi admin">
                    {navGroups.map((group, index) => (
                        <SidebarGroup
                            key={group.label ?? index}
                            className="py-2"
                        >
                            {group.label && (
                                <SidebarGroupLabel className="mb-1 px-3 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                    {group.label}
                                </SidebarGroupLabel>
                            )}

                            <SidebarMenu className="gap-1">
                                {group.items.map(
                                    ({ title, href, icon: Icon }) => {
                                        const active = href
                                            ? isActive(href)
                                            : false;

                                        return (
                                            <SidebarMenuItem key={title}>
                                                {href ? (
                                                    <SidebarMenuButton
                                                        asChild
                                                        isActive={active}
                                                        tooltip={{
                                                            children: title,
                                                        }}
                                                        className={itemClass}
                                                    >
                                                        <Link
                                                            href={href}
                                                            prefetch
                                                            aria-current={
                                                                active
                                                                    ? 'page'
                                                                    : undefined
                                                            }
                                                            onClick={() =>
                                                                setOpenMobile(
                                                                    false,
                                                                )
                                                            }
                                                        >
                                                            <Icon />
                                                            <span>{title}</span>
                                                        </Link>
                                                    </SidebarMenuButton>
                                                ) : (
                                                    <>
                                                        <SidebarMenuButton
                                                            disabled
                                                            className="h-10 rounded-lg px-3 text-[13px] text-slate-500"
                                                        >
                                                            <Icon />
                                                            <span>{title}</span>
                                                        </SidebarMenuButton>

                                                        <SidebarMenuBadge className="top-2.5! rounded-md bg-slate-100 px-2 text-[10px] font-medium text-slate-500">
                                                            Segera
                                                        </SidebarMenuBadge>
                                                    </>
                                                )}
                                            </SidebarMenuItem>
                                        );
                                    },
                                )}
                            </SidebarMenu>
                        </SidebarGroup>
                    ))}
                </nav>
            </SidebarContent>
        </Sidebar>
    );
}
