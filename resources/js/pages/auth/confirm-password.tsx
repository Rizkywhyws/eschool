import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { SettingsCard } from '@/components/settings/settings-card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Konfirmasi Kata Sandi" />

            <div>
                <SettingsCard
                    title="Konfirmasi identitas"
                    description="Masukkan kata sandi saat ini untuk melanjutkan tindakan ini."
                >
                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        className="space-y-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                {errors.password && (
                                    <div
                                        id="confirm-password-error"
                                        role="alert"
                                        className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                                    >
                                        <p>{errors.password}</p>
                                    </div>
                                )}

                                <div className="grid gap-2">
                                    <Label htmlFor="password">
                                        Kata sandi saat ini
                                    </Label>
                                    <div>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            required
                                            placeholder="Masukkan kata sandi"
                                            autoComplete="current-password"
                                            autoFocus
                                            aria-invalid={Boolean(
                                                errors.password,
                                            )}
                                            aria-describedby={
                                                errors.password
                                                    ? 'confirm-password-error'
                                                    : undefined
                                            }
                                            toggleLabels={[
                                                'Tampilkan kata sandi',
                                                'Sembunyikan kata sandi',
                                            ]}
                                            className="h-10 rounded-lg"
                                        />
                                    </div>
                                    <InputError message={errors.password} />
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    data-test="confirm-password-button"
                                >
                                    {processing
                                        ? 'Memverifikasi...'
                                        : 'Konfirmasi dan Lanjutkan'}
                                </Button>
                            </>
                        )}
                    </Form>
                </SettingsCard>
            </div>
        </>
    );
}
