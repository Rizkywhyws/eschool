import { router } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { AdminPage } from '@/components/admin/admin-page';
import { PromotionManagementDialog } from '@/components/admin/promotions/promotion-management-dialog';
import { PromotionPeriodForm } from '@/components/admin/promotions/promotion-period-form';
import { PromotionStatusTable } from '@/components/admin/promotions/promotion-status-table';
import { PromotionSummary } from '@/components/admin/promotions/promotion-summary';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { PROMOTION_ACTION_LABELS } from '@/types/promotion';
import type {
    PromotionAction,
    PromotionStatus,
    PromotionStudent,
    PromotionStudentView,
} from '@/types/promotion';

type Filters = {
    source_year: string;
    target_year: string;
    source_class: string;
};

type Props = {
    academicYears: string[];
    sourceClasses: string[];
    targetClasses: string[];
    filters: Filters;
    roster: (PromotionStudent & { processed: boolean })[];
};

type Edit = { action: PromotionAction | null; targetClass: string };

const URL = '/admin/promotions';

const needsTarget = (action: PromotionAction) =>
    action === 'promote' || action === 'repeat' || action === 'transfer';

function getStatus(
    student: PromotionStudent,
    processed: boolean,
): PromotionStatus {
    if (student.action === 'exclude') return 'excluded';
    if (processed) return 'processed';
    if (!student.action) return 'unassigned';
    if (needsTarget(student.action) && !student.targetClass)
        return 'incomplete';

    return 'ready';
}

export default function AdminPromotions({
    academicYears,
    sourceClasses,
    targetClasses,
    filters,
    roster,
}: Props) {
    const [edits, setEdits] = useState<Record<number, Edit>>({});
    const [managementOpen, setManagementOpen] = useState(false);

    const students: PromotionStudentView[] = roster.map(
        ({ processed, ...student }) => {
            const merged = processed
                ? student
                : { ...student, ...edits[student.id] };

            return { ...merged, status: getStatus(merged, processed) };
        },
    );

    const count = (status: PromotionStatus) =>
        students.filter((s) => s.status === status).length;
    const ready = count('ready');
    const processed = count('processed');
    const excluded = count('excluded');
    const unresolved = count('unassigned') + count('incomplete');
    const canConfirm =
        ready > 0 && unresolved === 0 && filters.target_year !== '';

    function changePeriod(next: Partial<Filters>) {
        router.get(URL, { ...filters, ...next }, { preserveScroll: true });
    }

    function applyEdit(ids: number[], edit: Edit) {
        setEdits((current) => ({
            ...current,
            ...Object.fromEntries(ids.map((id) => [id, edit])),
        }));
    }

    function handleConfirm() {
        const unprocessedStudentIds = new Set(
            roster
                .filter((student) => !student.processed)
                .map((student) => student.id),
        );
        const decisions = students
            .filter(
                (s) =>
                    s.status === 'ready' ||
                    (s.status === 'excluded' &&
                        unprocessedStudentIds.has(s.id)),
            )
            .map((s) => ({
                student_id: s.id,
                action: s.action,
                target_class: s.targetClass || null,
            }));

        const summary = Object.entries(PROMOTION_ACTION_LABELS)
            .map(
                ([action, label]) =>
                    [
                        label,
                        decisions.filter((d) => d.action === action).length,
                    ] as const,
            )
            .filter(([, total]) => total > 0)
            .map(([label, total]) => `${label}: ${total}`)
            .join(', ');

        setManagementOpen(false);

        confirmAction({
            title: 'Proses Kenaikan Kelas?',
            description: `${filters.source_class} (${filters.source_year}) ke ${filters.target_year}. ${summary}.`,
            confirmText: 'Ya, Proses',
            tone: 'success',
            icon: GraduationCap,
            success: {
                title: 'Kenaikan Kelas Diproses!',
                description: `${ready} murid berhasil diproses.`,
            },
            onConfirm: (callbacks) =>
                router.post(URL, { ...filters, decisions }, callbacks),
        });
    }

    return (
        <>
            <AdminPage
                title="Kenaikan Kelas"
                titleWeight="bold"
                description="Kelola keputusan kenaikan kelas dan pemetaan murid ke rombongan belajar pada tahun ajaran berikutnya."
                headerVariant="plain"
                actions={
                    <Button
                        onClick={() => setManagementOpen(true)}
                        disabled={students.length === 0}
                    >
                        Kelola Kenaikan Kelas
                    </Button>
                }
            >
                <div className="space-y-5">
                    <PromotionPeriodForm
                        academicYears={academicYears}
                        sourceClasses={sourceClasses}
                        sourceYear={filters.source_year}
                        targetYear={filters.target_year}
                        sourceClass={filters.source_class}
                        onSourceYearChange={(source_year) =>
                            changePeriod({
                                source_year,
                                target_year: '',
                                source_class: '',
                            })
                        }
                        onTargetYearChange={(target_year) =>
                            changePeriod({ target_year })
                        }
                        onSourceClassChange={(source_class) =>
                            changePeriod({ source_class })
                        }
                    />
                    <PromotionSummary
                        total={students.length}
                        processed={processed}
                        pending={students.length - processed - excluded}
                        excluded={excluded}
                    />
                    <PromotionStatusTable students={students} />
                </div>
            </AdminPage>

            <PromotionManagementDialog
                open={managementOpen}
                onOpenChange={setManagementOpen}
                students={students}
                targetClasses={targetClasses}
                sourceClass={filters.source_class}
                sourceYear={filters.source_year}
                targetYear={filters.target_year}
                readyCount={ready}
                processedCount={processed}
                excludedCount={excluded}
                unresolvedCount={unresolved}
                canConfirm={canConfirm}
                onActionChange={(id, action) =>
                    applyEdit([id], { action, targetClass: '' })
                }
                onTargetClassChange={(id, targetClass) =>
                    applyEdit([id], {
                        action:
                            students.find((s) => s.id === id)?.action ?? null,
                        targetClass,
                    })
                }
                onBulkChange={(ids, action, targetClass) =>
                    applyEdit(ids, {
                        action,
                        targetClass: needsTarget(action) ? targetClass : '',
                    })
                }
                onConfirm={handleConfirm}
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
