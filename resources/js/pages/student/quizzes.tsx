import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { QuizState } from '@/components/student/quiz/quiz-state';
import { TeacherPage as PageShell } from '@/components/teacher/teacher-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDateTime, PANEL } from '@/lib/quiz';
import type { StudentQuizIndexProps } from '@/types/student-quiz';

const ALL = '__all__';
const FILTER =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none';

export default function StudentQuizzes() {
    const { quizzes, courses, filters } =
        usePage<StudentQuizIndexProps>().props;
    const [search, setSearch] = useState(filters.search);

    function apply(next: Partial<StudentQuizIndexProps['filters']> = {}) {
        router.get(
            '/student/quizzes',
            { ...filters, search, ...next },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        apply();
    }

    return (
        <PageShell
            title="Kuis"
            description="Kuis dari mata pelajaran di kelas Anda."
        >
            <section className={`${PANEL} overflow-hidden`}>
                <header className="border-b border-slate-100 p-5 md:px-6">
                    <h2 className="text-base font-semibold text-slate-900">
                        Daftar Kuis
                    </h2>
                </header>

                <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-[minmax(14rem,1fr)_16rem] md:px-6">
                    <form onSubmit={submit}>
                        <Input
                            type="search"
                            aria-label="Cari judul kuis"
                            placeholder="Cari judul kuis..."
                            className={FILTER}
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </form>
                    <Select
                        value={
                            filters.course_id === ''
                                ? ALL
                                : String(filters.course_id)
                        }
                        onValueChange={(value) =>
                            apply({
                                course_id: value === ALL ? '' : Number(value),
                            })
                        }
                    >
                        <SelectTrigger
                            className={FILTER}
                            aria-label="Filter mata pelajaran"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>
                                Semua Mata Pelajaran
                            </SelectItem>
                            {courses.map((course) => (
                                <SelectItem
                                    key={course.id}
                                    value={String(course.id)}
                                >
                                    {course.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {quizzes.data.length === 0 && (
                    <p className="p-10 text-center text-sm text-slate-500">
                        Belum ada kuis yang dapat ditampilkan.
                    </p>
                )}

                <div className="divide-y divide-slate-100">
                    {quizzes.data.map((quiz) => (
                        <article key={quiz.id} className="px-5 py-4 md:px-6">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <Link
                                    href={`/student/quizzes/${quiz.id}`}
                                    className="text-sm font-semibold text-slate-900 hover:text-blue-700"
                                >
                                    {quiz.title}
                                </Link>
                                <QuizState state={quiz.state} />
                            </div>
                            <p className="mt-1.5 text-xs text-slate-500">
                                {quiz.course_name}, {quiz.class_name}
                            </p>
                            <p className="mt-2 text-xs text-slate-500">
                                {formatDateTime(quiz.opens_at)} sampai{' '}
                                {formatDateTime(quiz.closes_at)},{' '}
                                {quiz.duration_minutes} menit,{' '}
                                {quiz.questions_count} soal
                            </p>
                        </article>
                    ))}
                </div>

                {quizzes.last_page > 1 && (
                    <nav
                        aria-label="Halaman kuis"
                        className="flex flex-wrap gap-1 border-t border-slate-100 px-5 py-3 md:px-6"
                    >
                        {quizzes.links.map((link, index) => (
                            <Button
                                key={index}
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                disabled={!link.url}
                                onClick={() =>
                                    link.url &&
                                    router.get(
                                        link.url,
                                        {},
                                        {
                                            preserveState: true,
                                            preserveScroll: true,
                                        },
                                    )
                                }
                            >
                                {link.label
                                    .replace('&laquo; Previous', 'Sebelumnya')
                                    .replace('Next &raquo;', 'Berikutnya')}
                            </Button>
                        ))}
                    </nav>
                )}
            </section>
        </PageShell>
    );
}

StudentQuizzes.layout = {
    breadcrumbs: [{ title: 'Kuis', href: '/student/quizzes' }],
};
