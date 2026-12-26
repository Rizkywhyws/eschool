import { Link } from '@inertiajs/react';
import { ArrowLeft, Palette, ShieldCheck, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

const tabs = [
    { title: 'Profil', href: edit(), icon: UserRound },
    { title: 'Keamanan', href: editSecurity(), icon: ShieldCheck },
    { title: 'Tampilan', href: editAppearance(), icon: Palette },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="theme-biru min-h-svh bg-slate-50 text-foreground dark:bg-background">
            <main className="mx-auto w-full max-w-3xl space-y-6 p-4 md:py-10">
                <Button variant="outline" size="sm" asChild>
                    <Link href={dashboard()}>
                        <ArrowLeft />
                        Kembali ke Dashboard
                    </Link>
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
                    {tabs.map(({ title, href, icon: Icon }) => {
                        const active = isCurrentOrParentUrl(href);

                        return (
                            <Link
                                key={toUrl(href)}
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                    active
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-muted-foreground hover:bg-muted',
                                )}
                            >
                                <Icon className="size-4" />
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
