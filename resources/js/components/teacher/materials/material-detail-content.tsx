import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import { MaterialAttachmentList } from '@/components/teacher/materials/material-attachment-list';
import { Button } from '@/components/ui/button';
import type { Material } from '@/types/learning-material';

type Props = {
    material: Material;
    fileUrl: string | null;
};

export function MaterialDetailContent({ material, fileUrl }: Props) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${material.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                >
                    {material.status === 'published'
                        ? 'Dipublikasikan'
                        : 'Draft'}
                </span>

                <Button variant="outline" asChild>
                    <Link href="/guru/materials">
                        <ArrowLeft /> Kembali ke Materi
                    </Link>
                </Button>
            </div>

            <div className="prose prose-slate mt-5 max-w-none text-sm leading-7 whitespace-pre-wrap text-slate-700">
                {material.description}
            </div>

            <MaterialAttachmentList
                videoUrl={material.video_url}
                fileUrl={fileUrl}
            />

            <p className="mt-5 text-xs text-slate-400">
                Diperbarui {material.updated_at}
            </p>
        </section>
    );
}
