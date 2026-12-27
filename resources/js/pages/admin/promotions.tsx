
import { useMemo, useState } from 'react';
import { AdminPage } from '@/components/admin/admin-page';

import { PromotionPeriodForm } from '@/components/admin/promotions/promotion-period-form';
import { PromotionSummary } from '@/components/admin/promotions/promotion-summary';
import { PromotionStatusTable } from '@/components/admin/promotions/promotion-status-table';
import { PromotionManagementDialog } from '@/components/admin/promotions/promotion-management-dialog';

import { Button } from '@/components/ui/button';

import type {
    PromotionAction,
    PromotionStatus,
    PromotionStudent,
    PromotionStudentView,
} from '@/types/promotion';

const ACADEMIC_YEARS = [
    '2024/2025',
    '2025/2026',
    '2026/2027',
];

const SOURCE_CLASSES = [
    'X RPL 1',
    'X RPL 2',
];

const TARGET_CLASSES = [
    'X RPL 1',
    'X RPL 2',
    'XI RPL 1',
    'XI RPL 2',
    'XI TKJ 1',
];

const MOCK_ROSTERS: Record<string, PromotionStudent[]> = {
    'X RPL 1': [
        {
            id: 1,
            name: 'Andi Pratama',
            nis: '2025001',
            action: 'promote',
            targetClass: 'XI RPL 1',
        },
        {
            id: 2,
            name: 'Budi Santoso',
            nis: '2025002',
            action: 'repeat',
            targetClass: 'X RPL 1',
        },
        {
            id: 3,
            name: 'Citra Lestari',
            nis: '2025003',
            action: 'transfer',
            targetClass: 'XI TKJ 1',
        },
        {
            id: 4,
            name: 'Dewi Anggraini',
            nis: '2025004',
            action: 'promote',
            targetClass: '',
        },
        {
            id: 5,
            name: 'Eko Saputra',
            nis: '2025005',
            action: null,
            targetClass: '',
        },
        {
            id: 6,
            name: 'Fajar Ramadhan',
            nis: '2025006',
            action: 'graduate',
            targetClass: '',
        },
        {
            id: 7,
            name: 'Gita Permata',
            nis: '2025007',
            action: 'exclude',
            targetClass: '',
        },
        {
            id: 8,
            name: 'Hana Putri',
            nis: '2025008',
            action: 'promote',
            targetClass: 'XI RPL 2',
        },
        {
            id: 9,
            name: 'Ilham Maulana',
            nis: '2025009',
            action: null,
            targetClass: '',
        },
        {
            id: 10,
            name: 'Joko Firmansyah',
            nis: '2025010',
            action: 'repeat',
            targetClass: '',
        },
    ],

    'X RPL 2': [
        {
            id: 11,
            name: 'Karin Amelia',
            nis: '2025011',
            action: 'promote',
            targetClass: 'XI RPL 1',
        },
        {
            id: 12,
            name: 'Lukman Hakim',
            nis: '2025012',
            action: null,
            targetClass: '',
        },
        {
            id: 13,
            name: 'Maya Salsabila',
            nis: '2025013',
            action: 'transfer',
            targetClass: '',
        },
    ],
};

function requiresTargetClass(action: PromotionAction) {
    return (
        action === 'promote' ||
        action === 'repeat' ||
        action === 'transfer'
    );
}

function getStudentStatus(
    student: PromotionStudent,
    processedStudentIds: Set<number>,
): PromotionStatus {
    if (student.action === 'exclude') {
        return 'excluded';
    }

    if (processedStudentIds.has(student.id)) {
        return 'processed';
    }

    if (!student.action) {
        return 'unassigned';
    }

    if (
        requiresTargetClass(student.action) &&
        !student.targetClass
    ) {
        return 'incomplete';
    }

    return 'ready';
}

function getSummary(students: PromotionStudentView[]) {
    const processed = students.filter(
        (student) => student.status === 'processed',
    ).length;

    const excluded = students.filter(
        (student) => student.status === 'excluded',
    ).length;

    const ready = students.filter(
        (student) => student.status === 'ready',
    ).length;

    const incomplete = students.filter(
        (student) => student.status === 'incomplete',
    ).length;

    const unassigned = students.filter(
        (student) => student.status === 'unassigned',
    ).length;

    return {
        total: students.length,
        processed,
        excluded,
        ready,
        incomplete,
        unassigned,
        pending: students.length - processed - excluded,
    };
}

export default function AdminPromotions() {
    const [sourceYear, setSourceYear] = useState('2025/2026');
    const [targetYear, setTargetYear] = useState('2026/2027');
    const [sourceClass, setSourceClass] = useState('X RPL 1');

    const [students, setStudents] = useState<PromotionStudent[]>(
        MOCK_ROSTERS['X RPL 1'].map((student) => ({ ...student })),
    );

    const [processedStudentIds, setProcessedStudentIds] = useState<
        Set<number>
    >(new Set());

    const [managementOpen, setManagementOpen] = useState(false);

    const studentsWithStatus = useMemo<PromotionStudentView[]>(
        () =>
            students.map((student) => ({
                ...student,
                status: getStudentStatus(
                    student,
                    processedStudentIds,
                ),
            })),
        [students, processedStudentIds],
    );

    const summary = useMemo(
        () => getSummary(studentsWithStatus),
        [studentsWithStatus],
    );

    const unresolvedCount =
        summary.unassigned + summary.incomplete;

    const canConfirm =
        summary.ready > 0 &&
        unresolvedCount === 0 &&
        sourceYear !== targetYear;

    function resetProcessedStatus() {
        setProcessedStudentIds(new Set());
    }

    function handleSourceClassChange(value: string) {
        setSourceClass(value);

        setStudents(
            MOCK_ROSTERS[value].map((student) => ({ ...student })),
        );

        resetProcessedStatus();
    }

    function handleSourceYearChange(value: string) {
        setSourceYear(value);

        if (value === targetYear) {
            const nextYear = ACADEMIC_YEARS.find(
                (year) => year !== value,
            );

            if (nextYear) {
                setTargetYear(nextYear);
            }
        }

        resetProcessedStatus();
    }

    function handleTargetYearChange(value: string) {
        setTargetYear(value);
        resetProcessedStatus();
    }

    function handleActionChange(
        studentId: number,
        action: PromotionAction | null,
    ) {
        if (processedStudentIds.has(studentId)) {
            return;
        }

        setStudents((current) =>
            current.map((student) =>
                student.id === studentId
                    ? {
                          ...student,
                          action,
                          targetClass: '',
                      }
                    : student,
            ),
        );
    }

    function handleTargetClassChange(
        studentId: number,
        targetClass: string,
    ) {
        if (processedStudentIds.has(studentId)) {
            return;
        }

        setStudents((current) =>
            current.map((student) =>
                student.id === studentId
                    ? {
                          ...student,
                          targetClass,
                      }
                    : student,
            ),
        );
    }

    function handleBulkChange(
        studentIds: number[],
        action: PromotionAction,
        targetClass: string,
    ) {
        if (studentIds.length === 0) {
            return;
        }

        const selectedIds = new Set(
            studentIds.filter(
                (id) => !processedStudentIds.has(id),
            ),
        );

        if (selectedIds.size === 0) {
            return;
        }

        const target = requiresTargetClass(action)
            ? targetClass
            : '';

        setStudents((current) =>
            current.map((student) => {
                if (!selectedIds.has(student.id)) {
                    return student;
                }

                return {
                    ...student,
                    action,
                    targetClass: target,
                };
            }),
        );
    }

    function handleSimulateConfirmation() {
        if (!canConfirm) {
            return;
        }

        const readyStudentIds = studentsWithStatus
            .filter((student) => student.status === 'ready')
            .map((student) => student.id);

        if (readyStudentIds.length === 0) {
            return;
        }

        setProcessedStudentIds((current) => {
            const next = new Set(current);

            readyStudentIds.forEach((id) => next.add(id));

            return next;
        });
    }

    return (
        <>
            <AdminPage
                title="Kenaikan Kelas"
                titleWeight='bold'
                description="Kelola keputusan kenaikan kelas dan pemetaan murid ke rombongan belajar pada tahun ajaran berikutnya."
                headerVariant="plain"
                actions={
                    <Button
                        onClick={() => setManagementOpen(true)}
                    >
                        Kelola Kenaikan Kelas
                    </Button>
                }
            >
                <div className="space-y-5">
                    <PromotionPeriodForm
                        academicYears={ACADEMIC_YEARS}
                        sourceClasses={SOURCE_CLASSES}
                        sourceYear={sourceYear}
                        targetYear={targetYear}
                        sourceClass={sourceClass}
                        onSourceYearChange={handleSourceYearChange}
                        onTargetYearChange={handleTargetYearChange}
                        onSourceClassChange={handleSourceClassChange}
                    />

                    <PromotionSummary
                        total={summary.total}
                        processed={summary.processed}
                        pending={summary.pending}
                        excluded={summary.excluded}
                    />

                    <PromotionStatusTable
                        students={studentsWithStatus}
                    />
                </div>
            </AdminPage>

            <PromotionManagementDialog
                open={managementOpen}
                onOpenChange={setManagementOpen}
                students={studentsWithStatus}
                targetClasses={TARGET_CLASSES}
                sourceClass={sourceClass}
                sourceYear={sourceYear}
                targetYear={targetYear}
                readyCount={summary.ready}
                processedCount={summary.processed}
                excludedCount={summary.excluded}
                unresolvedCount={unresolvedCount}
                canConfirm={canConfirm}
                onActionChange={handleActionChange}
                onTargetClassChange={handleTargetClassChange}
                onBulkChange={handleBulkChange}
                onConfirm={handleSimulateConfirmation}
            />
        </>
    );
}

AdminPromotions.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Kenaikan Kelas', href: '/admin/promotions' },
    ],
};
