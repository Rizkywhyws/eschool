
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import type { BreadcrumbItem } from '@/types';

export function AdminHeader({
    breadcrumbs,
}: {
    breadcrumbs: BreadcrumbItem[];
}) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    return (
        <header className="theme-biru sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 text-foreground md:h-16 md:rounded-t-xl md:px-6">
            <div className="flex min-w-0 items-center gap-3">
                <SidebarTrigger className="-ml-1 rounded-lg text-muted-foreground transition hover:bg-primary/10 hover:text-primary" />

                <nav aria-label="Breadcrumb" className="min-w-0">
                    <ol className="flex items-center gap-2">
                        {breadcrumbs.map((item, index) => (
                            <li
                                key={item.title}
                                className="flex min-w-0 items-center gap-2"
                            >
                                {index > 0 && (
                                    <ChevronRight
                                        aria-hidden
                                        className="size-3.5 shrink-0 text-muted-foreground/50"
                                    />
                                )}

                                {index === breadcrumbs.length - 1 ? (
                                    <span
                                        aria-current="page"
                                        className="truncate text-sm font-semibold text-foreground"
                                    >
                                        {item.title}
                                    </span>
                                ) : (
                                    <Link
                                        href={item.href}
                                        className="truncate text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        {item.title}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ol>
                </nav>
            </div>

            {auth.user && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            className="h-10 gap-2 rounded-xl border border-transparent px-2 transition hover:border-border hover:bg-muted"
                            aria-label={`Menu akun ${auth.user.name}`}
                        >
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-primary/10 text-xs font-bold text-primary">
                                {getInitials(auth.user.name)}
                            </span>

                            <span className="hidden max-w-40 truncate text-sm font-semibold text-foreground sm:block">
                                {auth.user.name}
                            </span>

                            <ChevronDown
                                aria-hidden
                                className="size-4 text-muted-foreground transition-transform"
                            />
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        side="bottom"
                        sideOffset={8}
                        className="w-60 rounded-xl border border-border bg-card p-1.5 text-card-foreground shadow-xl shadow-slate-900/10"
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </header>
    );
}
