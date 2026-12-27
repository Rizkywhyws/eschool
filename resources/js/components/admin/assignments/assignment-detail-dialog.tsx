
import { AdminDialog } from '@/components/admin/admin-dialog';
import { cn } from '@/lib/utils';
import type { TeacherAssignment } from '@/types/teacher-assignment';

type Props = {
    assignment: TeacherAssignment | null;
    onClose: () => void;
};

type DetailItem = {
    label: string;
    value: string;
    type?: 'code' | 'academic-year';
};

export function AssignmentDetailDialog({ assignment, onClose }: Props) {
    if (!assignment) {
        return null;
    }

    const academicYear = assignment.academic_year.semester
        ? `${assignment.academic_year.name} (${assignment.academic_year.semester})`
        : assignment.academic_year.name;

    const details: DetailItem[] = [
        {
            label: 'Nama Guru',
            value: assignment.teacher.name,
        },
        {
            label: 'Mata Pelajaran',
            value: assignment.course.name,
        },
        {
            label: 'Kode Mata Pelajaran',
            value: assignment.course.code,
            type: 'code',
        },
        {
            label: 'Kelas',
            value: assignment.school_class.name,
        },
        {
            label: 'Jenjang Kelas',
            value: assignment.school_class.level,
        },
        {
            label: 'Tahun Ajaran',
            value: academicYear,
            type: 'academic-year',
        },
    ];

    return (
        <AdminDialog
            title="Detail Penugasan"
            description="Informasi penugasan guru pada kelas dan mata pelajaran."
            onClose={onClose}
            className="max-w-md"
        >
            <dl className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {details.map((detail) => (
                    <div
                        key={detail.label}
                        className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
                    >
                        <dt className="shrink-0 text-xs font-medium text-slate-500">
                            {detail.label}
                        </dt>

                        <dd
                            className={cn(
                                'min-w-0 break-words text-left text-sm sm:text-right',
                                detail.type === 'code'
                                    ? 'font-mono text-[13px] font-semibold tracking-wide text-blue-700'
                                    : detail.type === 'academic-year'
                                      ? 'font-sans text-sm font-semibold tracking-tight text-violet-700 tabular-nums'
                                      : 'font-medium text-slate-900',
                            )}
                        >
                            {detail.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </AdminDialog>
    );
}
