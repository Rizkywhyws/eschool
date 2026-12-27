import { router } from "@inertiajs/react";
import { Plus } from "lucide-react";
import type { ComponentProps } from "react";
import { useEffect, useRef, useState } from "react";

import { AdminPage } from "@/components/admin/admin-page";
import { ScheduleFilters } from "@/components/admin/schedules/schedule-filters";
import { ScheduleFormDialog } from "@/components/admin/schedules/schedule-form-dialog";
import { ScheduleTable } from "@/components/admin/schedules/schedule-table";

import { Button } from "@/components/ui/button";
import { confirmAction } from "@/lib/confirm";

import type {
    AssignmentOption,
    PaginatedSchedules,
    Schedule,
    ScheduleFilterValues,
} from "@/types/schedule";

type Props = {
    schedules: PaginatedSchedules;
    assignments: AssignmentOption[];
    filters: Partial<Record<keyof ScheduleFilterValues, string | number>>;
};

const URL = "/admin/schedules";
type ScheduleTableProps = ComponentProps<typeof ScheduleTable>;

const toQuery = (values: ScheduleFilterValues) =>
    Object.fromEntries(
        Object.entries(values).filter(
            ([, value]) => value !== "" && value !== "all",
        ),
    );

export default function AdminSchedules({
    schedules,
    assignments,
    filters,
}: Props) {
    const [values, setValues] = useState<ScheduleFilterValues>({
        search: String(filters.search ?? ""),
        class_id: String(filters.class_id ?? "all"),
        teacher_id: String(filters.teacher_id ?? "all"),
        course_id: String(filters.course_id ?? "all"),
        day: String(filters.day ?? "all"),
    });

    const [editing, setEditing] = useState<Schedule | null | undefined>(
        undefined,
    );
    const [view, setView] = useState<ScheduleTableProps["view"]>(
        "table" as ScheduleTableProps["view"],
    );
    const [perPage, setPerPage] = useState<ScheduleTableProps["perPage"]>(10);

    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const timeout = window.setTimeout(() => {
            router.get(URL, toQuery(values), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 350);

        return () => window.clearTimeout(timeout);
    }, [values]);

    function confirmDelete({ id, assignment }: Schedule) {
        confirmAction({
            title: "Hapus Jadwal?",
            description: `Jadwal ${assignment.course_name} di ${assignment.class_name} akan dihapus.`,
            confirmText: "Ya, Hapus",
            success: {
                title: "Jadwal Dihapus!",
                description: "Jadwal telah dihapus.",
                tone: "danger",
            },
            onConfirm: (callbacks) => router.delete(`${URL}/${id}`, callbacks),
        });
    }

    return (
        <>
            <AdminPage
                title="Jadwal Pelajaran"
                titleWeight="bold"
                description="Atur jadwal tatap muka mingguan per kelas, jam pelajaran, guru pengampu, dan ruang belajar."
                headerVariant="plain"
                actions={
                    <Button onClick={() => setEditing(null)}>
                        <Plus />
                        Tambah Jadwal
                    </Button>
                }
            >
                <ScheduleTable
                    schedules={schedules}
                    view={view}
                    perPage={perPage}
                    onViewChange={setView}
                    onPerPageChange={setPerPage}
                    filters={
                        <ScheduleFilters
                            values={values}
                            assignments={assignments}
                            onChange={setValues}
                        />
                    }
                    onEdit={setEditing}
                    onDelete={confirmDelete}
                    onPageChange={(page) =>
                        router.get(
                            URL,
                            { ...toQuery(values), page },
                            {
                                preserveState: true,
                                preserveScroll: true,
                            },
                        )
                    }
                />
            </AdminPage>

            {editing !== undefined && (
                <ScheduleFormDialog
                    schedule={editing}
                    assignments={assignments}
                    onClose={() => setEditing(undefined)}
                />
            )}
        </>
    );
}

AdminSchedules.layout = {
    breadcrumbs: [
        { title: "Dashboard", href: "/admin/dashboard" },
        { title: "Jadwal Pelajaran", href: "/admin/schedules" },
    ],
};
