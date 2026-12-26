import { X } from 'lucide-react';

import type { TeacherAssignment } from '@/types/teacher-assignment';

type Props = {
    assignment: TeacherAssignment | null;
    onClose: () => void;
};

function DetailItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">
                {label}
            </span>
            <span className="text-sm font-medium text-foreground">
                {value || '-'}
            </span>
        </div>
    );
}

export function AssignmentDetailDialog({
    assignment,
    onClose,
}: Props) {
    if (!assignment) return null;

    const academicYear = assignment.academic_year.semester
        ? `${assignment.academic_year.name} (${assignment.academic_year.semester})`
        : assignment.academic_year.name;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="assignment-detail-title"
                className="w-full max-w-md overflow-hidden rounded-xl border bg-card shadow-xl"
            >
                <header className="flex items-center justify-between border-b px-6 py-4">
                    <div>
                        <h2
                            id="assignment-detail-title"
                            className="text-lg font-semibold"
                        >
                            Detail Penugasan
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Informasi penugasan Guru.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X className="size-5" />
                    </button>
                </header>

                <div className="grid gap-5 px-6 py-5">
                    <DetailItem
                        label="Nama Guru"
                        value={assignment.teacher.name}
                    />

                    <DetailItem
                        label="Mata Pelajaran"
                        value={assignment.course.name}
                    />

                    <DetailItem
                        label="Kode Mata Pelajaran"
                        value={assignment.course.code}
                    />

                    <DetailItem
                        label="Kelas"
                        value={assignment.school_class.name}
                    />

                    <DetailItem
                        label="Tingkat"
                        value={assignment.school_class.level}
                    />

                    <DetailItem
                        label="Tahun Ajaran"
                        value={academicYear}
                    />
                </div>

                <footer className="flex justify-end border-t bg-muted/20 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
                    >
                        Tutup
                    </button>
                </footer>
            </section>
        </div>
    );
}
