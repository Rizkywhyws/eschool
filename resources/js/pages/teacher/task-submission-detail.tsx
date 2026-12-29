import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import { TaskAttachmentList } from '@/components/teacher/tasks/task-attachment-list';
import { TaskGradeForm } from '@/components/teacher/tasks/task-grade-form';
import { TeacherPage } from '@/components/teacher/teacher-page';
import { Button } from '@/components/ui/button';
import type { TaskSubmissionDetailProps } from '@/types/task';

export default function TeacherTaskSubmissionDetail() {
    const { task, submission } = usePage<TaskSubmissionDetailProps>().props;

    return (
        <TeacherPage
            title={submission.student.name}
            description={`${task.title} · ${task.assignment.class_name} · ${task.assignment.course_name}`}
            actions={
                <Button variant="outline" asChild>
                    <Link href={`/guru/assignments/${task.id}`}>
                        <ArrowLeft /> Kembali ke Pengumpulan
                    </Link>
                </Button>
            }
        >
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
                    <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${submission.is_late ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}
                    >
                        {submission.is_late ? 'Terlambat' : 'Terkumpul'}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        Versi {submission.version}
                    </span>
                    <span className="text-xs text-slate-500">
                        Dikirim {submission.submitted_at}
                    </span>
                </div>

                {submission.versions.length > 1 && (
                    <nav
                        aria-label="Riwayat versi pengumpulan"
                        className="mt-4 flex flex-wrap items-center gap-2"
                    >
                        <span className="text-xs text-slate-500">
                            Riwayat versi:
                        </span>
                        {submission.versions.map((version) => (
                            <Button
                                key={version.version}
                                type="button"
                                size="sm"
                                variant={
                                    version.version === submission.version
                                        ? 'default'
                                        : 'outline'
                                }
                                asChild
                            >
                                <Link href={version.url}>
                                    v{version.version}
                                    {version.is_current ? ' · terbaru' : ''}
                                </Link>
                            </Button>
                        ))}
                    </nav>
                )}

                <div className="mt-5">
                    <h2 className="text-sm font-semibold text-slate-900">
                        Jawaban Teks
                    </h2>
                    <div className="mt-2 min-h-12 text-sm leading-7 whitespace-pre-wrap text-slate-700">
                        {submission.answer_text ||
                            'Murid mengumpulkan melalui lampiran.'}
                    </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                    <h2 className="mb-3 text-sm font-semibold text-slate-900">
                        Lampiran Murid
                    </h2>
                    {submission.attachments.length > 0 ? (
                        <TaskAttachmentList
                            attachments={submission.attachments}
                            title="Lampiran pengumpulan Murid"
                        />
                    ) : (
                        <p className="text-xs text-slate-400">
                            Tidak ada lampiran.
                        </p>
                    )}
                </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-slate-900">
                            Penilaian
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Status penilaian dan publikasi disimpan terpisah.
                        </p>
                    </div>
                    <div className="flex gap-2 text-xs">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                            {submission.grading_status === 'graded'
                                ? `Dinilai · ${submission.score}`
                                : 'Belum dinilai'}
                        </span>
                        <span
                            className={`rounded-full px-2.5 py-1 ${submission.publication_status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                        >
                            {submission.publication_status === 'published'
                                ? 'Dipublikasikan'
                                : 'Draft'}
                        </span>
                    </div>
                </div>
                <TaskGradeForm taskId={task.id} submission={submission} />
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <header className="border-b border-slate-100 px-5 py-4">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Riwayat Penilaian
                    </h2>
                </header>
                {submission.history.length === 0 ? (
                    <p className="px-5 py-8 text-center text-xs text-slate-500">
                        Belum ada perubahan nilai.
                    </p>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {submission.history.map((history) => (
                            <article key={history.id} className="px-5 py-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-medium text-slate-800">
                                        Nilai {history.score} ·{' '}
                                        {history.publication_status ===
                                        'published'
                                            ? 'Dipublikasikan'
                                            : 'Draft'}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        {history.changed_at} · {history.teacher}
                                    </p>
                                </div>
                                {history.feedback && (
                                    <p className="mt-2 text-sm whitespace-pre-wrap text-slate-600">
                                        {history.feedback}
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </TeacherPage>
    );
}

TeacherTaskSubmissionDetail.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/guru/dashboard' },
        { title: 'Tugas', href: '/guru/assignments' },
        { title: 'Pengumpulan', href: '/guru/assignments' },
    ],
};
