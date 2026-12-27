
import { Info } from 'lucide-react';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Props = {
    academicYears: string[];
    sourceClasses: string[];
    sourceYear: string;
    targetYear: string;
    sourceClass: string;
    disabled?: boolean;
    onSourceYearChange: (value: string) => void;
    onTargetYearChange: (value: string) => void;
    onSourceClassChange: (value: string) => void;
};

const FIELD =
    'h-10 w-full min-w-0 rounded-lg border-slate-200 bg-white text-sm shadow-none transition-colors data-[size=default]:h-10 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/10';

export function PromotionPeriodForm({
    academicYears,
    sourceClasses,
    sourceYear,
    targetYear,
    sourceClass,
    disabled = false,
    onSourceYearChange,
    onTargetYearChange,
    onSourceClassChange,
}: Props) {
    const targetYears = academicYears.filter(
        (year) => year !== sourceYear,
    );

    return (
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="space-y-1">
                <h2 className="text-base font-semibold tracking-tight text-slate-900">
                    Periode Akademik
                </h2>

                <p className="text-xs text-slate-500">
                    Tentukan periode asal dan tujuan serta rombel yang akan diproses.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="min-w-0 space-y-2">
                    <label className="text-xs font-medium text-slate-600">
                        Tahun Ajaran Asal
                    </label>

                    <Select
                        value={sourceYear}
                        onValueChange={onSourceYearChange}
                        disabled={disabled}
                    >
                        <SelectTrigger className={FIELD}>
                            <SelectValue placeholder="Pilih tahun ajaran" />
                        </SelectTrigger>

                        <SelectContent>
                            {academicYears.map((year) => (
                                <SelectItem key={year} value={year}>
                                    {year}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="min-w-0 space-y-2">
                    <label className="text-xs font-medium text-slate-600">
                        Tahun Ajaran Tujuan
                    </label>

                    <Select
                        value={targetYear}
                        onValueChange={onTargetYearChange}
                        disabled={disabled}
                    >
                        <SelectTrigger className={FIELD}>
                            <SelectValue placeholder="Pilih tahun tujuan" />
                        </SelectTrigger>

                        <SelectContent>
                            {targetYears.map((year) => (
                                <SelectItem key={year} value={year}>
                                    {year}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {sourceYear === targetYear && (
                        <p className="text-xs text-red-600">
                            Tahun ajaran tujuan harus berbeda dari tahun asal.
                        </p>
                    )}
                </div>

                <div className="min-w-0 space-y-2">
                    <label className="text-xs font-medium text-slate-600">
                        Rombel Asal
                    </label>

                    <Select
                        value={sourceClass}
                        onValueChange={onSourceClassChange}
                        disabled={disabled}
                    >
                        <SelectTrigger className={FIELD}>
                            <SelectValue placeholder="Pilih rombel asal" />
                        </SelectTrigger>

                        <SelectContent>
                            {sourceClasses.map((className) => (
                                <SelectItem
                                    key={className}
                                    value={className}
                                >
                                    {className}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4">
                <Info className="mt-0.5 size-4 shrink-0 text-blue-600" />

                <p className="text-xs leading-relaxed text-slate-500">
                    Pastikan rombel untuk tahun ajaran tujuan sudah dibuat
                    melalui Manajemen Kelas sebelum melakukan pemetaan murid.
                </p>
            </div>
        </section>
    );
}
