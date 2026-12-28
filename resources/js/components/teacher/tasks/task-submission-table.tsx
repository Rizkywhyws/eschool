import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { StudentTaskRow } from '@/types/task';

type Props = {
    students: {
        data: StudentTaskRow[];
        current_page: number;
        last_page: number;
        links: { url: string | null; label: string; active: boolean }[];
        total: number;
    };
};

export function TaskSubmissionTable({ students }: Props) {
    const submittedCount = students.data.filter(
        (student) => student.submission,
    ).length;

    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 px-5 py-4 md:px-6">
                <div>
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Pengumpulan Murid
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Daftar seluruh Murid aktif di kelas ini dan status
                        pengumpulannya.
                    </p>
                </div>
                <p className="text-xs text-slate-500 tabular-nums">
                    {submittedCount} dari {students.total} pada halaman ini
                    telah mengumpulkan
                </p>
            </header>

            {students.data.length === 0 ? (
                <div className="px-5 py-12 text-center">
                    <FileText className="mx-auto size-7 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-700">
                        Belum ada Murid aktif di kelas ini
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/70">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-5 py-3 text-xs font-semibold text-slate-500"
                                >
                                    Murid
                                </th>
                                <th
                                    scope="col"
                                    className="px-5 py-3 text-xs font-semibold text-slate-500"
                                >
                                    Pengumpulan
                                </th>
                                <th
                                    scope="col"
                                    className="px-5 py-3 text-xs font-semibold text-slate-500"
                                >
                                    Penilaian
                                </th>
                                <th
                                    scope="col"
                                    className="px-5 py-3 text-right text-xs font-semibold text-slate-500"
                                >
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {students.data.map((student) => (
                                <tr
                                    key={student.id}
                                    className="hover:bg-slate-50/50"
                                >
                                    <td className="px-5 py-3.5">
                                        <p className="font-medium text-slate-800">
                                            {student.name}
                                        </p>
                                        {student.nis && (
                                            <p className="mt-0.5 text-xs text-slate-400">
                                                NIS {student.nis}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        {student.submission ? (
                                            <div className="space-y-1">
                                                <span
                                                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${student.submission.is_late ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}
                                                >
                                                    {student.submission.is_late
                                                        ? 'Terlambat'
                                                        : 'Terkumpul'}
                                                </span>
                                                <p className="text-xs text-slate-400">
                                                    {
                                                        student.submission
                                                            .submitted_at
                                                    }{' '}
                                                    · v
                                                    {student.submission.version}
                                                </p>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-500">
                                                Belum mengumpulkan
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        {student.submission ? (
                                            <div className="space-y-1 text-xs">
                                                <p
                                                    className={
                                                        student.submission
                                                            .grading_status ===
                                                        'graded'
                                                            ? 'text-slate-700'
                                                            : 'text-amber-700'
                                                    }
                                                >
                                                    {student.submission
                                                        .grading_status ===
                                                    'graded'
                                                        ? `Dinilai · ${student.submission.score ?? '—'}`
                                                        : 'Menunggu penilaian'}
                                                </p>
                                                <p className="text-slate-400">
                                                    {student.submission
                                                        .publication_status ===
                                                    'published'
                                                        ? 'Nilai dipublikasikan'
                                                        : 'Nilai belum dipublikasikan'}
                                                </p>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-400">
                                                —
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        {student.submission ? (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={
                                                        student.submission
                                                            .detail_url
                                                    }
                                                >
                                                    Periksa
                                                </Link>
                                            </Button>
                                        ) : (
                                            <span className="text-xs text-slate-300">
                                                Belum ada hasil
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {students.last_page > 1 && (
                <nav
                    aria-label="Halaman pengumpulan"
                    className="flex items-center justify-between border-t border-slate-100 px-5 py-3 md:px-6"
                >
                    <p className="text-xs text-slate-500">
                        Halaman {students.current_page} dari{' '}
                        {students.last_page}
                    </p>
                    <div className="flex gap-1">
                        {students.links.map((link, index) => (
                            <Button
                                key={`${index}-${link.label}`}
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label={link.label}
                                disabled={!link.url}
                                onClick={() =>
                                    link.url &&
                                    router.get(
                                        link.url,
                                        {},
                                        { preserveScroll: true },
                                    )
                                }
                            >
                                {index === 0 ? (
                                    <ChevronLeft className="size-4" />
                                ) : index === students.links.length - 1 ? (
                                    <ChevronRight className="size-4" />
                                ) : (
                                    link.label
                                )}
                            </Button>
                        ))}
                    </div>
                </nav>
            )}
        </section>
    );
}
