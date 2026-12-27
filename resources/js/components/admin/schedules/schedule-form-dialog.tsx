import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AdminDialog } from '@/components/admin/admin-dialog';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { showSuccess } from '@/lib/success';
import { DAYS } from '@/types/schedule';
import type { AssignmentOption, Schedule } from '@/types/schedule';

type Props = {
    schedule: Schedule | null;
    assignments: AssignmentOption[];
    onClose: () => void;
};

export function ScheduleFormDialog({ schedule, assignments, onClose }: Props) {
    const [classId, setClassId] = useState(
        String(schedule?.assignment.class_id ?? ''),
    );
    const form = useForm({
        teaching_assignment_id: String(schedule?.assignment.id ?? ''),
        day: String(schedule?.day ?? 1),
        start_time: schedule?.start_time ?? '',
        end_time: schedule?.end_time ?? '',
        room: schedule?.room ?? '',
    });

    const classes = [
        ...new Map(
            assignments.map((a) => [
                a.class_id,
                `${a.class_name} · ${a.academic_year}`,
            ]),
        ),
    ];
    const subjects = assignments.filter((a) => String(a.class_id) === classId);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const url = schedule
            ? `/admin/schedules/${schedule.id}`
            : '/admin/schedules';

        form.submit(schedule ? 'put' : 'post', url, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                showSuccess({
                    title: schedule
                        ? 'Perubahan Disimpan!'
                        : 'Jadwal Ditambahkan!',
                    description: 'Jadwal pelajaran berhasil disimpan.',
                });
            },
        });
    }

    return (
        <AdminDialog
            title={schedule ? 'Ubah Jadwal' : 'Tambah Jadwal'}
            description="Pilih kelas, lalu mata pelajaran dan gurunya."
            onClose={onClose}
            busy={form.processing}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="grid gap-1.5">
                    <Label htmlFor="class">Kelas</Label>
                    <Select
                        value={classId}
                        onValueChange={(value) => {
                            setClassId(value);
                            form.setData('teaching_assignment_id', '');
                        }}
                        required
                    >
                        <SelectTrigger id="class" className="w-full">
                            <SelectValue placeholder="Pilih kelas" />
                        </SelectTrigger>
                        <SelectContent>
                            {classes.map(([id, label]) => (
                                <SelectItem key={id} value={String(id)}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="assignment">Mata pelajaran dan guru</Label>
                    <Select
                        value={form.data.teaching_assignment_id}
                        onValueChange={(value) =>
                            form.setData('teaching_assignment_id', value)
                        }
                        disabled={!classId}
                        required
                    >
                        <SelectTrigger id="assignment" className="w-full">
                            <SelectValue placeholder="Pilih penugasan" />
                        </SelectTrigger>
                        <SelectContent>
                            {subjects.map((a) => (
                                <SelectItem key={a.id} value={String(a.id)}>
                                    {a.course_name} · {a.teacher_name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.teaching_assignment_id} />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="day">Hari</Label>
                    <Select
                        value={form.data.day}
                        onValueChange={(value) => form.setData('day', value)}
                    >
                        <SelectTrigger id="day" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {DAYS.map((day, i) => (
                                <SelectItem key={day} value={String(i + 1)}>
                                    {day}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={form.errors.day} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {(
                        [
                            ['start_time', 'Jam mulai'],
                            ['end_time', 'Jam selesai'],
                        ] as const
                    ).map(([key, label]) => (
                        <div key={key} className="grid content-start gap-1.5">
                            <Label htmlFor={key}>{label}</Label>
                            <Input
                                id={key}
                                type="time"
                                required
                                value={form.data[key]}
                                onChange={(e) =>
                                    form.setData(key, e.target.value)
                                }
                            />
                            <InputError message={form.errors[key]} />
                        </div>
                    ))}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="room">Ruang (opsional)</Label>
                    <Input
                        id="room"
                        maxLength={50}
                        value={form.data.room}
                        onChange={(e) => form.setData('room', e.target.value)}
                    />
                    <InputError message={form.errors.room} />
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={form.processing}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Menyimpan…' : 'Simpan'}
                    </Button>
                </DialogFooter>
            </form>
        </AdminDialog>
    );
}
