import { Download, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { TaskAttachment } from '@/types/task';

export function TaskAttachmentList({
    attachments,
    title,
}: {
    attachments: TaskAttachment[];
    title: string;
}) {
    if (attachments.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap gap-2" aria-label={title}>
            {attachments.map((attachment) => (
                <Button
                    key={attachment.url}
                    type="button"
                    variant="outline"
                    asChild
                >
                    <a href={attachment.url}>
                        <FileText className="size-4" />
                        {attachment.label}
                        <Download className="size-3.5 text-slate-400" />
                    </a>
                </Button>
            ))}
        </div>
    );
}
