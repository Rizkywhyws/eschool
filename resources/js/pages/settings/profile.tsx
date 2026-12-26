import { Form, Head, usePage } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { SettingsCard } from '@/components/settings/settings-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';

export default function Profile() {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <>
            <Head title="Profil" />

            <SettingsCard
                title="Informasi Profil"
                description="Perbarui nama dan email akun Anda."
                icon={UserRound}
            >
                <Form
                    {...ProfileController.update.form()}
                    options={{ preserveScroll: true }}
                    className="space-y-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nama lengkap</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={auth.user.name}
                                    autoComplete="name"
                                    required
                                    className="h-10 rounded-lg"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    defaultValue={auth.user.email}
                                    autoComplete="username"
                                    required
                                    className="h-10 rounded-lg"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <Button
                                disabled={processing}
                                data-test="update-profile-button"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </Button>
                        </>
                    )}
                </Form>
            </SettingsCard>

            <section className="rounded-2xl border border-destructive/30 bg-card p-5 md:p-6">
                <DeleteUser />
            </section>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [{ title: 'Profil', href: edit() }],
};
