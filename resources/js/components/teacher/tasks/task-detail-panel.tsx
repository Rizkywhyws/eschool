import { CalendarClock, FileText } from 'lucide-react';

import { TaskAttachmentList } from '@/components/teacher/tasks/task-attachment-list';
import type { Task } from '@/types/task';

export function TaskDetailPanel({ task }: { task: Task }) {
    const submissionMode = {
        text: 'Jawaban teks',
        file: 'File',
        both: 'Teks dan file',
    }[task.submission_mode];

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
                <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${task.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                >
                    {task.status === 'published' ? 'Dipublikasikan' : 'Draft'}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                    {submissionMode}
                </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="size-3.5 text-slate-400" />
                    Tenggat {task.due_at_label}
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <FileText className="size-3.5 text-slate-400" />
                    {task.submissions_count} pengumpulan
                </span>
            </div>

            <div className="prose prose-slate mt-5 max-w-none text-sm leading-7 whitespace-pre-wrap text-slate-700">
                {task.instructions}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
                <TaskAttachmentList
                    attachments={task.attachments}
                    title="Lampiran tugas"
                />
                {task.attachments.length === 0 && (
                    <p className="text-xs text-slate-400">
                        Tidak ada lampiran tugas.
                    </p>
                )}
            </div>
        </section>
    );
}
