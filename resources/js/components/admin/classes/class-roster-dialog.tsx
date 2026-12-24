import { AdminDialog } from '@/components/admin/admin-dialog';
import type { SchoolClass } from '@/types/school-class';

type Props = {
    schoolClass: SchoolClass;
    onClose: () => void;
};

export function ClassRosterDialog({ schoolClass, onClose }: Props) {
    const { students } = schoolClass;
    const details = [
        ['Tingkat', schoolClass.level],
        ['Wali kelas', schoolClass.homeroom_teacher?.name ?? 'Belum ditentukan'],
        [
            'Jumlah murid',
            schoolClass.students_count ?? students?.length ?? 'Belum tersedia',
        ],
    ];

    return (
        <AdminDialog
            title={`Daftar murid ${schoolClass.name}`}
            description={`Tahun ajaran ${schoolClass.academic_year}`}
            onClose={onClose}
            className="max-w-lg"
        >
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
                {details.map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="font-medium">{value}</dd>
                    </div>
                ))}
            </dl>

            {!students?.length ? (
                <p className="rounded-md bg-muted p-4 text-center text-sm text-muted-foreground">
                    {students
                        ? 'Belum ada murid di kelas ini.'
                        : 'Daftar murid belum tersedia dari server.'}
                </p>
            ) : (
                <ol className="max-h-72 shrink-0 divide-y divide-border overflow-y-auto rounded-md border border-border text-sm">
                    {students.map((student, index) => (
                        <li
                            key={student.id}
                            className="flex justify-between gap-4 px-4 py-2.5"
                        >
                            <span>
                                {index + 1}. {student.name}
                            </span>
                            <span className="text-muted-foreground tabular-nums">
                                {student.identifier}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </AdminDialog>
    );
}