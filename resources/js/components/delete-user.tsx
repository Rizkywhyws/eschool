import { Form } from '@inertiajs/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useRef } from 'react';

import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <section className="space-y-5">
            <div>
                <h2 className="font-semibold tracking-tight text-foreground">
                    Hapus Akun
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Hapus akun Anda secara permanen dari E-School.
                </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        Akun yang memiliki riwayat akademik tidak dapat dihapus.
                        Hubungi Admin sekolah untuk menonaktifkan akun.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            type="button"
                            variant="destructive"
                            className="shrink-0"
                            data-test="delete-user-button"
                        >
                            <Trash2 className="size-4" />
                            Hapus Akun
                        </Button>
                    </DialogTrigger>

                    <DialogContent className="sm:max-w-md">
                        <div className="space-y-2">
                            <DialogTitle>
                                Yakin ingin menghapus akun?
                            </DialogTitle>
                            <DialogDescription>
                                Penghapusan akun tidak dapat dibatalkan. Riwayat
                                akademik akan tetap dilindungi dan akun yang
                                memiliki riwayat tersebut tidak dapat dihapus.
                            </DialogDescription>
                        </div>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{ preserveScroll: true }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnError={['password']}
                            resetOnSuccess
                            className="space-y-5"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="delete-account-password">
                                            Kata sandi saat ini
                                        </Label>
                                        <PasswordInput
                                            id="delete-account-password"
                                            name="password"
                                            ref={passwordInput}
                                            placeholder="Masukkan kata sandi"
                                            autoComplete="current-password"
                                            autoFocus
                                            aria-invalid={Boolean(
                                                errors.password,
                                            )}
                                            toggleLabels={[
                                                'Tampilkan kata sandi',
                                                'Sembunyikan kata sandi',
                                            ]}
                                            className="h-10 rounded-lg"
                                        />
                                        <InputError message={errors.password} />
                                        <InputError message={errors.account} />
                                    </div>

                                    <DialogFooter className="gap-2 sm:gap-2">
                                        <DialogClose asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                            >
                                                Batal
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            type="submit"
                                            variant="destructive"
                                            disabled={processing}
                                            data-test="confirm-delete-user-button"
                                        >
                                            {processing && (
                                                <Spinner className="motion-reduce:animate-none" />
                                            )}
                                            {processing
                                                ? 'Menghapus...'
                                                : 'Hapus Akun'}
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </section>
    );
}
