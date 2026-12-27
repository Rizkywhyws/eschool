
import { AdminDialog } from '@/components/admin/admin-dialog';
import type { Course } from '@/types/course';

type Props = {
    course: Course;
    onClose: () => void;
};

export function CourseDetailDialog({ course, onClose }: Props) {
    return (
        <AdminDialog
            title="Detail Mata Pelajaran"
            description="Informasi mata pelajaran yang terdaftar."
            onClose={onClose}
        >
            <dl className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
                    <dt className="shrink-0 text-xs font-medium text-slate-500">
                        Nama Mata Pelajaran
                    </dt>

                    <dd className="min-w-0 break-words text-sm font-semibold tracking-tight text-slate-900 sm:text-right">
                        {course.name}
                    </dd>
                </div>

                <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
                    <dt className="shrink-0 text-xs font-medium text-slate-500">
                        Kode Mata Pelajaran
                    </dt>

                    <dd className="min-w-0 break-words font-mono text-[13px] font-semibold tracking-wide text-blue-700 sm:text-right">
                        {course.code}
                    </dd>
                </div>
            </dl>
        </AdminDialog>
    );
}
