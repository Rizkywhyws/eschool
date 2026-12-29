import { router, usePage } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { TeacherPage } from '@/components/teacher/teacher-page';
import { QuizFilters } from '@/components/teacher/quizzes/quiz-filters';
import { QuizFormDialog } from '@/components/teacher/quizzes/quiz-form-dialog';
import { QuizTable } from '@/components/teacher/quizzes/quiz-table';
import { Button } from '@/components/ui/button';
import { confirmAction } from '@/lib/confirm';
import { PANEL, withErrorToast } from '@/lib/quiz';
import type { QuizIndexProps, QuizSummary } from '@/types/quiz';

export default function TeacherQuizzes() {
    const { quizzes, filters, assignments } = usePage<QuizIndexProps>().props;
    const [dialogQuiz, setDialogQuiz] = useState<
        QuizSummary | null | undefined
    >(undefined);
    const [search, setSearch] = useState(filters.search);

    function applyFilters(next: Partial<QuizIndexProps['filters']> = {}) {
        router.get(
            '/teacher/quizzes',
            { ...filters, search, ...next },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function resetFilters() {
        setSearch('');
        router.get(
            '/teacher/quizzes',
            { search: '', status: '', assignment_id: '' },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function removeQuiz(quiz: QuizSummary) {
        confirmAction({
            title: 'Hapus Kuis?',
            description: `Kuis "${quiz.title}" beserta pertanyaannya akan dihapus.`,
            confirmText: 'Ya, Hapus',
            tone: 'danger',
            icon: Trash2,
            success: {
                title: 'Kuis Dihapus',
                description: 'Kuis berhasil dihapus.',
                tone: 'danger',
            },
            onConfirm: (callbacks) =>
                router.delete(
                    `/teacher/quizzes/${quiz.id}`,
                    withErrorToast(callbacks),
                ),
        });
    }

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        applyFilters();
    }

    return (
        <TeacherPage
            title="Kuis & Penilaian"
            description="Kelola kuis, soal, dan penilaian untuk kelas yang Anda ampu."
            actions={
                <Button
                    type="button"
                    onClick={() => setDialogQuiz(null)}
                    disabled={assignments.length === 0}
                >
                    <Plus className="size-4" />
                    Tambah Kuis
                </Button>
            }
        >
            <section className={`${PANEL} overflow-hidden`}>
                <header className="border-b border-slate-100 p-5 md:px-6">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Daftar Kuis
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Kuis berdasarkan penugasan kelas dan mata pelajaran
                        Anda.
                    </p>
                </header>

                <QuizFilters
                    assignments={assignments}
                    filters={filters}
                    search={search}
                    onSearchChange={setSearch}
                    onSearchSubmit={submitSearch}
                    onFilterChange={applyFilters}
                />

                <QuizTable
                    quizzes={quizzes}
                    filters={filters}
                    hasAssignments={assignments.length > 0}
                    onCreate={() => setDialogQuiz(null)}
                    onEdit={setDialogQuiz}
                    onDelete={removeQuiz}
                    onResetFilters={resetFilters}
                />
            </section>

            {dialogQuiz !== undefined && (
                <QuizFormDialog
                    quiz={dialogQuiz}
                    assignments={assignments}
                    onClose={() => setDialogQuiz(undefined)}
                />
            )}
        </TeacherPage>
    );
}

TeacherQuizzes.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/teacher/dashboard' },
        { title: 'Kuis & Penilaian', href: '/teacher/quizzes' },
    ],
};
