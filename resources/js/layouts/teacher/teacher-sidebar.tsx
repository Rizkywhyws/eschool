import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    ClipboardList,
    GraduationCap,
    LayoutDashboard,
    School,
    UsersRound,
} from 'lucide-react';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';

const navGroups = [
    {
        label: undefined,
        items: [
            {
                title: 'Dashboard',
                href: '/teacher/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        label: 'Pembelajaran',
        items: [
            { title: 'Kelas Saya', href: '/teacher/classes', icon: School },
            {
                title: 'Kalender',
                href: '/teacher/calendar',
                icon: CalendarDays,
            },
            { title: 'Materi', href: '/teacher/materials', icon: BookOpen },
            {
                title: 'Tugas',
                href: '/teacher/assignments',
                icon: ClipboardList,
            },
            {
                title: 'Kuis & Penilaian',
                href: '/teacher/quizzes',
                icon: ClipboardCheck,
            },
            {
                title: 'Analitik',
                href: '/teacher/analytics',
                icon: GraduationCap,
            },
        ],
    },
    {
        label: 'Kehadiran',
        items: [
            {
                title: 'Presensi',
                href: '/teacher/attendance',
                icon: UsersRound,
            },
        ],
    },
];

export function TeacherSidebar() {
    const { url } = usePage();
    const { setOpenMobile } = useSidebar();
    const pathname = url.split('?')[0];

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
                            <Link href="/teacher/dashboard">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20 group-data-[collapsible=icon]:size-8">
                                    <GraduationCap className="size-5" />
                                </span>
                                <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
                                    <span className="text-sm font-bold tracking-tight text-slate-900">
                                        E-School
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                        Ruang Guru
                                    </span>
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className="gap-2 px-2 py-4 group-data-[collapsible=icon]:px-0">
                <nav aria-label="Navigasi Guru">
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
                                        const active =
                                            pathname === href ||
                                            pathname.startsWith(`${href}/`);

                                        return (
                                            <SidebarMenuItem key={href}>
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={active}
                                                    tooltip={{
                                                        children: title,
                                                    }}
                                                    className="relative h-10 rounded-lg px-3 text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-700 data-[active=true]:bg-blue-50 data-[active=true]:font-semibold data-[active=true]:text-blue-700 data-[active=true]:before:absolute data-[active=true]:before:inset-y-2 data-[active=true]:before:left-0 data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-full data-[active=true]:before:bg-blue-600"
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
                                                            setOpenMobile(false)
                                                        }
                                                    >
                                                        <Icon />
                                                        <span>{title}</span>
                                                    </Link>
                                                </SidebarMenuButton>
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
