// [file name]: resources/js/Pages/School/Admin/Timetable/Index.jsx
import { Head, usePage, router } from "@inertiajs/react";
import { useState } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { Plus, RefreshCw, Grid, Layout, Settings } from "lucide-react";
import TimetableGrid from "./Partials/TimetableGrid";
import TimetableDragDrop from "./Partials/TimetableDragDrop";

export default function Index({
    classes,
    selectedClassId,
    timetableData,
    days,
    periods,
    allTimetables,
}) {
    const { flash } = usePage().props;
    const [selectedClass, setSelectedClass] = useState(selectedClassId);
    const [viewMode, setViewMode] = useState("grid");
    const [isLoading, setIsLoading] = useState(false);

    const handleClassChange = (classId) => {
        setSelectedClass(classId);
        setIsLoading(true);
        router.get(
            route("school-admin.timetable.index"),
            { class_id: classId },
            {
                preserveState: true,
                onFinish: () => setIsLoading(false),
            }
        );
    };

    const selectedClassObj = classes.find((c) => c.id == selectedClass);
    const safeDays = Array.isArray(days)
        ? days
        : ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const safePeriods = Array.isArray(periods) ? periods : [];

    return (
        <SchoolAdminLayout>
            <Head title="Timetable Management" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Timetable Management
                        </h1>
                        <p className="text-gray-600 text-xs">
                            Manage and schedule classes with drag-and-drop
                            functionality
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={() =>
                                setViewMode(
                                    viewMode === "grid" ? "drag-drop" : "grid"
                                )
                            }
                            className="text-xs px-2 py-1 h-8"
                        >
                            {viewMode === "grid" ? (
                                <>
                                    <Layout className="w-3 h-3 mr-1" />
                                    Drag & Drop
                                </>
                            ) : (
                                <>
                                    <Grid className="w-3 h-3 mr-1" />
                                    Grid View
                                </>
                            )}
                        </Button>
                        <Button
                            variant="outline"
                            asChild
                            className="text-xs px-2 py-1 h-8"
                        >
                            <a href={route("school-admin.periods.index")}>
                                <Settings className="w-3 h-3 mr-1" />
                                Setup Periods
                            </a>
                        </Button>
                    </div>
                </div>

                {flash.success && (
                    <div className="bg-green-50 border border-green-200 text-green-800 px-3 py-2 rounded-md text-xs">
                        {flash.success}
                    </div>
                )}
                {flash.error && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-md text-xs">
                        {flash.error}
                    </div>
                )}

                {safePeriods.length === 0 && (
                    <Card className="border-amber-200 bg-amber-50">
                        <CardContent className="p-3">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center">
                                    <Settings className="w-3 h-3 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-amber-800 text-sm">
                                        Setup Required
                                    </h3>
                                    <p className="text-amber-700 text-xs">
                                        Please set up your school periods first.
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    className="ml-auto text-xs px-2 py-1 h-8"
                                >
                                    <a
                                        href={route(
                                            "school-admin.periods.index"
                                        )}
                                    >
                                        <Settings className="w-3 h-3 mr-1" />
                                        Setup Periods
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardContent className="p-3">
                        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                            <div className="flex-1">
                                <label className="text-xs font-medium text-gray-700 mb-1 block">
                                    Select Class
                                </label>
                                <Select
                                    value={selectedClass}
                                    onValueChange={handleClassChange}
                                >
                                    <SelectTrigger className="w-full sm:w-64 text-xs h-8">
                                        <SelectValue placeholder="Select a class" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {classes.map((classItem) => (
                                            <SelectItem
                                                key={classItem.id}
                                                value={classItem.id.toString()}
                                                className="text-xs"
                                            >
                                                {classItem.name}{" "}
                                                {classItem.section
                                                    ? `- ${classItem.section}`
                                                    : ""}
                                                {classItem.students_count
                                                    ? ` (${classItem.students_count} students)`
                                                    : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {selectedClassObj && (
                                <div className="text-xs text-gray-600">
                                    Viewing: <strong>{selectedClassObj.name} {selectedClassObj.section}</strong>
                                    {viewMode === 'drag-drop' && (
                                        <span className="ml-1 text-blue-600">(Drag subjects to schedule)</span>
                                    )}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {isLoading ? (
                    <Card>
                        <CardContent className="p-6 text-center">
                            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                            <p className="mt-1 text-gray-600 text-xs">
                                Loading timetable...
                            </p>
                        </CardContent>
                    </Card>
                ) : selectedClass ? (
                    safePeriods.length > 0 ? (
                        viewMode === 'grid' ? (
                            <TimetableGrid
                                timetableData={timetableData || {}}
                                days={safeDays}
                                classId={selectedClass}
                                periods={safePeriods}
                            />
                        ) : (
                            <TimetableDragDrop
                                timetableData={timetableData || {}}
                                days={safeDays}
                                classId={selectedClass}
                                periods={safePeriods}
                                allTimetables={allTimetables || []}
                            />
                            
                        )
                    ) : (
                        <Card>
                            <CardContent className="p-6 text-center">
                                <Settings className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                                <h3 className="text-base font-semibold text-gray-900 mb-1">
                                    Periods Not Set Up
                                </h3>
                                <p className="text-gray-600 text-xs mb-2">
                                    Set up periods to create timetables.
                                </p>
                                <Button
                                    asChild
                                    className="text-xs px-2 py-1 h-8"
                                >
                                    <a
                                        href={route(
                                            "school-admin.periods.index"
                                        )}
                                    >
                                        <Settings className="w-3 h-3 mr-1" />
                                        Setup Periods
                                    </a>
                                </Button>
                            </CardContent>
                        </Card>
                    )
                ) : (
                    <Card>
                        <CardContent className="p-6 text-center">
                            <p className="text-gray-600 text-xs">
                                Please select a class to view the timetable.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </SchoolAdminLayout>
    );
}
