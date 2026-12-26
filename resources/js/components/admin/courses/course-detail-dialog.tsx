import { AdminDialog } from '@/components/admin/admin-dialog';
import type { Course } from '@/types/course';

type Props = {
    course: Course;
    onClose: () => void;
};

export function CourseDetailDialog({ course, onClose }: Props) {
    const details = [
        ['Nama', course.name],
        ['Kode', course.code],
    ];

    return (
        <AdminDialog
            title="Detail Mata Pelajaran"
            description="Informasi mata pelajaran."
            onClose={onClose}
        >
            <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-muted/30 text-sm">
                {details.map(([label, value]) => (
                    <div
                        key={label}
                        className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                        <dt className="text-xs text-muted-foreground">
                            {label}
                        </dt>
                        <dd className="text-right font-semibold">{value}</dd>
                    </div>
                ))}
            </dl>
        </AdminDialog>
    );
}
