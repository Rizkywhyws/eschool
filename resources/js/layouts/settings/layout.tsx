import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

import { Button } from '@/components/ui/button';
import { cn, toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

const tabs = [
    { key: 'profile', title: 'Profil', href: edit() },
    { key: 'security', title: 'Keamanan', href: editSecurity() },
    { key: 'appearance', title: 'Tampilan', href: editAppearance() },
];

type SettingsTab = (typeof tabs)[number]['key'];

function normalizePath(path: string): string {
    const pathname = new URL(path, 'http://localhost').pathname;
    return pathname.replace(/\/+$/, '') || '/';
}

export default function SettingsLayout({ children }: PropsWithChildren) {
    const page = usePage();
    const activePath = normalizePath(page.url);
    const confirmationTab =
        page.component === 'auth/confirm-password'
            ? (page.props as typeof page.props & { settingsTab?: SettingsTab })
                  .settingsTab
            : undefined;

    return (
        <div className="theme-biru min-h-svh bg-slate-50 text-foreground dark:bg-background">
            <main className="mx-auto w-full max-w-3xl space-y-6 p-4 md:py-10">
                <Button variant="outline" size="sm" asChild>
                    <Link href={dashboard()}>Kembali ke Dashboard</Link>
                </Button>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Pengaturan Akun
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola profil, keamanan, dan tampilan akun Anda.
                    </p>
                </div>

                <nav
                    aria-label="Pengaturan"
                    className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1"
                >
                    {tabs.map(({ key, title, href }) => {
                        const tabPath = normalizePath(toUrl(href));
                        const active = confirmationTab
                            ? confirmationTab === key
                            : activePath === tabPath ||
                              activePath.startsWith(`${tabPath}/`);

                        return (
                            <Link
                                key={toUrl(href)}
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                    active
                                        ? 'bg-[#2F5FB3] text-white hover:bg-[#264E96]'
                                        : 'text-muted-foreground hover:bg-[#EAF1FC] hover:text-[#2F5FB3]',
                                )}
                            >
                                {title}
                            </Link>
                        );
                    })}
                </nav>

                {children}
            </main>
        </div>
    );
}
