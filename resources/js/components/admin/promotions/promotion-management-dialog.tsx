import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { PromotionStudentTable } from "@/components/admin/promotions/promotion-student-table";
import type { PromotionStudentView } from "@/types/promotion";

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    students: PromotionStudentView[];
    targetClasses: string[];
    sourceClass: string;
    sourceYear: string;
    targetYear: string;
    readyCount: number;
    processedCount: number;
    excludedCount: number;
    unresolvedCount: number;
    canConfirm: boolean;
    onActionChange: (
        studentId: number,
        action: PromotionStudentView["action"],
    ) => void;
    onTargetClassChange: (studentId: number, targetClass: string) => void;
    onBulkChange: (
        studentIds: number[],
        action: NonNullable<PromotionStudentView["action"]>,
        targetClass: string,
    ) => void;
    onConfirm: () => void;
};

export function PromotionManagementDialog({
    open,
    onOpenChange,
    students,
    targetClasses,
    sourceClass,
    sourceYear,
    targetYear,
    readyCount,
    processedCount,
    excludedCount,
    unresolvedCount,
    canConfirm,
    onActionChange,
    onTargetClassChange,
    onBulkChange,
    onConfirm,
}: Props) {
    const [search, setSearch] = useState("");

    const metrics = [
        {
            label: "Siap Diproses",
            value: readyCount,
            className: "text-blue-700",
        },
        {
            label: "Sudah Diproses",
            value: processedCount,
            className: "text-emerald-700",
        },
        {
            label: "Perlu Tindakan",
            value: unresolvedCount,
            className:
                unresolvedCount > 0 ? "text-amber-700" : "text-slate-800",
        },
        {
            label: "Dikecualikan",
            value: excludedCount,
            className: "text-slate-600",
        },
    ];

    let informationMessage =
        "Periksa kembali keputusan dan rombel tujuan sebelum menjalankan pemrosesan.";

    if (unresolvedCount > 0) {
        informationMessage = `Masih terdapat ${unresolvedCount} murid yang belum memiliki keputusan lengkap. Lengkapi data tersebut sebelum memproses kenaikan kelas.`;
    } else if (readyCount > 0) {
        informationMessage = `${readyCount} murid siap diproses. Murid yang sudah diproses tidak akan diproses ulang.`;
    } else if (processedCount > 0) {
        informationMessage =
            "Seluruh keputusan yang memenuhi syarat telah diproses.";
    } else {
        informationMessage =
            "Tidak ada murid yang perlu diproses. Periksa kembali keputusan dan status pengecualian.";
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="
                    flex
                    max-h-[92vh]
                    w-[calc(100vw-2rem)]
                    max-w-[1000px]
                    flex-col
                    gap-0
                    overflow-hidden
                    p-0
                    sm:max-w-[1000px]
                "
            >
                <DialogHeader className="shrink-0 border-b border-slate-200 px-6 py-5 sm:px-7">
                    <DialogTitle className="text-lg font-semibold tracking-tight text-slate-900">
                        Kelola Kenaikan Kelas
                    </DialogTitle>

                    <DialogDescription className="mt-1 text-sm leading-relaxed text-slate-500">
                        Tentukan keputusan setiap murid dan lakukan pemrosesan
                        kenaikan kelas.
                    </DialogDescription>
                </DialogHeader>

                <div
                    className="
                        min-h-0
                        flex-1
                        space-y-5
                        overflow-y-auto
                        overscroll-contain
                        px-6
                        py-5
                        sm:px-7
                        [scrollbar-width:none]
                        [&::-webkit-scrollbar]:hidden
                    ">
                    <section className="flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-slate-200 pb-5">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Rombel Asal
                            </p>
                            <p className="mt-1.5 text-sm font-semibold text-slate-800">
                                {sourceClass}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Tahun Ajaran Asal
                            </p>
                            <p className="mt-1.5 text-sm font-medium text-slate-700 tabular-nums">
                                {sourceYear}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Tahun Ajaran Tujuan
                            </p>
                            <p className="mt-1.5 text-sm font-semibold text-slate-800 tabular-nums">
                                {targetYear}
                            </p>
                        </div>
                    </section>

                    <section
                        aria-label="Ringkasan pemrosesan"
                        className="grid grid-cols-2 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0"
                    >
                        {metrics.map((metric) => (
                            <div
                                key={metric.label}
                                className="py-3 first:pr-4 even:pl-4 sm:px-5 sm:first:pl-0 sm:last:pr-0"
                            >
                                <p
                                    className={`text-2xl font-semibold tracking-tight tabular-nums ${metric.className}`}
                                >
                                    {metric.value.toLocaleString("id-ID")}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    {metric.label}
                                </p>
                            </div>
                        ))}
                    </section>

                    <PromotionStudentTable
                        students={students}
                        targetClasses={targetClasses}
                        search={search}
                        onSearchChange={setSearch}
                        onActionChange={onActionChange}
                        onTargetClassChange={onTargetClassChange}
                        onBulkChange={onBulkChange}
                    />

                    <p
                        className={`text-xs leading-relaxed ${
                            unresolvedCount > 0
                                ? "text-amber-700"
                                : "text-slate-500"
                        }`}
                        role="status"
                    >
                        {informationMessage}
                    </p>
                </div>

                <DialogFooter className="shrink-0 border-t border-slate-200 px-6 py-4 sm:px-7">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Tutup
                    </Button>

                    <Button
                        type="button"
                        disabled={!canConfirm}
                        onClick={onConfirm}
                    >
                        {readyCount > 0
                            ? `Proses ${readyCount.toLocaleString("id-ID")} Murid`
                            : "Proses Kenaikan Kelas"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
