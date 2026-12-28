import { ExternalLink, FileDown } from 'lucide-react';

import { Button } from '@/components/ui/button';

type Props = {
    videoUrl: string | null;
    fileUrl: string | null;
};

export function MaterialAttachmentList({ videoUrl, fileUrl }: Props) {
    if (!videoUrl && !fileUrl) {
        return null;
    }

    return (
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
            {videoUrl && (
                <Button variant="outline" asChild>
                    <a href={videoUrl} target="_blank" rel="noreferrer">
                        <ExternalLink /> Buka Video
                    </a>
                </Button>
            )}

            {fileUrl && (
                <Button variant="outline" asChild>
                    <a href={fileUrl}>
                        <FileDown /> Unduh PDF
                    </a>
                </Button>
            )}
        </div>
    );
}
