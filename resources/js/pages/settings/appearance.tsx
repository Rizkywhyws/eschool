import { Head } from '@inertiajs/react';
import { Palette } from 'lucide-react';
import AppearanceTabs from '@/components/appearance-tabs';
import { SettingsCard } from '@/components/settings/settings-card';
import { edit } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Tampilan" />

            <SettingsCard
                title="Tema Aplikasi"
                description="Pilih terang, gelap, atau mengikuti perangkat."
                icon={Palette}
            >
                <AppearanceTabs />
            </SettingsCard>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [{ title: 'Tampilan', href: edit() }],
};
