import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { RadioGroup, RadioGroupItem } from "@/Components/UI/radio-group";
import { Label } from "@/Components/UI/label";
import { Textarea } from "@/Components/UI/textarea";
import { Input } from "@/Components/UI/input";
import {
    CheckCircle,
    XCircle,
    Clock,
    Home,
    ArrowLeft,
    Save,
    Users,
    Calendar,
    ClipboardList,
    Search,
    Filter,
    Download,
    Eye,
    RotateCcw,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";

export default function AttendanceToday({ class: classItem, students, today }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("all");
    const [showOnlyUnmarked, setShowOnlyUnmarked] = useState(false);

    const { data, setData, post, processing, errors, recentlySuccessful } =
        useForm({
            attendance: students.map((student) => ({
                student_id: student.id,
                status: student.attendance?.status || "",
                remarks: student.attendance?.remarks || "",
            })),
        });

    // Filter students based on search and filters
    const filteredStudents = useMemo(() => {
        return students.filter((student, index) => {
            const matchesSearch =
                student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.admission_number
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase());

            const currentStatus = data.attendance[index]?.status;
            const matchesStatus =
                selectedStatus === "all" || currentStatus === selectedStatus;
            const matchesUnmarked = !showOnlyUnmarked || !currentStatus;

            return matchesSearch && matchesStatus && matchesUnmarked;
        });
    }, [
        students,
        searchTerm,
        selectedStatus,
        showOnlyUnmarked,
        data.attendance,
    ]);

    const handleStatusChange = (index, status) => {
        const updatedAttendance = [...data.attendance];
        updatedAttendance[index] = {
            ...updatedAttendance[index],
            status,
        };
        setData("attendance", updatedAttendance);
    };

    const handleRemarksChange = (index, remarks) => {
        const updatedAttendance = [...data.attendance];
        updatedAttendance[index] = {
            ...updatedAttendance[index],
            remarks,
        };
        setData("attendance", updatedAttendance);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route("teacher.attendance.mark", classItem.id));
    };

    const getStatusCount = (status) => {
        return data.attendance.filter((item) => item.status === status).length;
    };

    const markAll = (status) => {
        const updatedAttendance = data.attendance.map((item) => ({
            ...item,
            status,
        }));
        setData("attendance", updatedAttendance);
    };

    const resetAll = () => {
        const updatedAttendance = data.attendance.map((item) => ({
            ...item,
            status: "",
            remarks: "",
        }));
        setData("attendance", updatedAttendance);
    };

    const markRemaining = (status) => {
        const updatedAttendance = data.attendance.map((item, index) => ({
            ...item,
            status: !item.status ? status : item.status,
        }));
        setData("attendance", updatedAttendance);
    };

    // Auto-save functionality (optional - uncomment if needed)
    // useEffect(() => {
    //     if (data.attendance.some(item => item.status)) {
    //         const timeoutId = setTimeout(() => {
    //             post(route('teacher.attendance.mark', classItem.id), {
    //                 preserveScroll: true,
    //                 preserveState: true,
    //             });
    //         }, 3000);
    //         return () => clearTimeout(timeoutId);
    //     }
    // }, [data.attendance]);

    const totalStudents = students.length;
    const presentCount = getStatusCount("present");
    const attendanceRate =
        totalStudents > 0
            ? Math.round((presentCount / totalStudents) * 100)
            : 0;
    const unmarkedCount = data.attendance.filter((item) => !item.status).length;
    const markedCount = totalStudents - unmarkedCount;

    const statusOptions = [
        {
            value: "present",
            label: "Present",
            icon: CheckCircle,
            color: "text-green-600",
            bgColor: "bg-green-500",
        },
        {
            value: "absent",
            label: "Absent",
            icon: XCircle,
            color: "text-red-600",
            bgColor: "bg-red-500",
        },
        {
            value: "late",
            label: "Late",
            icon: Clock,
            color: "text-yellow-600",
            bgColor: "bg-yellow-500",
        },
        {
            value: "excused",
            label: "Excused",
            icon: Home,
            color: "text-blue-600",
            bgColor: "bg-blue-500",
        },
        {
            value: "half_day",
            label: "Half Day",
            icon: Clock,
            color: "text-orange-600",
            bgColor: "bg-orange-500",
        },
    ];

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.attendance.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Attendance
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Mark Attendance - {classItem.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                <Calendar className="w-3 h-3 inline mr-1" />
                                {today} • {students.length} students
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge
                            variant={
                                attendanceRate >= 80 ? "default" : "destructive"
                            }
                        >
                            <ClipboardList className="w-3 h-3 mr-1" />
                            {attendanceRate}% Present
                        </Badge>
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route("teacher.attendance.history", {
                                    class: classItem.id,
                                })}
                            >
                                <Eye className="w-4 h-4 mr-2" />
                                View History
                            </Link>
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Mark Attendance - ${classItem.name}`} />

            {/* Success Message */}
            {recentlySuccessful && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <p className="text-green-800 font-medium">
                            Attendance saved successfully!
                        </p>
                    </div>
                </div>
            )}

            {/* Summary Stats with Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
                <Card className="lg:col-span-3 bg-card border-border">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {statusOptions.map((status) => (
                                <div key={status.value} className="text-center">
                                    <status.icon
                                        className={`h-8 w-8 ${status.color} mx-auto mb-2`}
                                    />
                                    <p className="text-2xl font-bold text-foreground">
                                        {getStatusCount(status.value)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {status.label}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-4">
                            <div className="flex justify-between text-sm text-muted-foreground mb-2">
                                <span>Attendance Progress</span>
                                <span>
                                    {markedCount}/{totalStudents} marked
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{
                                        width: `${
                                            (markedCount / totalStudents) * 100
                                        }%`,
                                    }}
                                ></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-6 flex flex-col justify-center h-full">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-foreground mb-2">
                                {attendanceRate}%
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Current Rate
                            </p>
                            <div className="mt-4 space-y-2">
                                <Badge
                                    variant={
                                        unmarkedCount === 0
                                            ? "default"
                                            : "secondary"
                                    }
                                    className="w-full"
                                >
                                    {unmarkedCount} Unmarked
                                </Badge>
                                <Badge variant="outline" className="w-full">
                                    {markedCount} Marked
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="mb-6 bg-card border-border">
                <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                        <div>
                            <h3 className="font-medium text-foreground">
                                Quick Actions
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                Bulk actions for attendance marking
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => markAll("present")}
                            >
                                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                Mark All Present
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => markAll("absent")}
                            >
                                <XCircle className="h-4 w-4 mr-2 text-red-600" />
                                Mark All Absent
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => markRemaining("present")}
                            >
                                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                Mark Remaining Present
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetAll}
                            >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Reset All
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Filters and Search */}
            <Card className="mb-6 bg-card border-border">
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex flex-col md:flex-row gap-4 flex-1">
                            {/* Search */}
                            <div className="relative flex-1 md:max-w-xs">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search students..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={selectedStatus}
                                onChange={(e) =>
                                    setSelectedStatus(e.target.value)
                                }
                                className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
                            >
                                <option value="all">All Statuses</option>
                                {statusOptions.map((status) => (
                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </option>
                                ))}
                            </select>

                            {/* Unmarked Filter */}
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={showOnlyUnmarked}
                                    onChange={(e) =>
                                        setShowOnlyUnmarked(e.target.checked)
                                    }
                                    className="rounded border-border"
                                />
                                <span className="text-sm text-foreground">
                                    Show only unmarked
                                </span>
                            </label>
                        </div>

                        <div className="text-sm text-muted-foreground">
                            Showing {filteredStudents.length} of{" "}
                            {students.length} students
                        </div>
                    </div>
                </CardContent>
            </Card>

            <form onSubmit={submit}>
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <ClipboardList className="w-5 h-5" />
                            Student Attendance
                            <Badge variant="outline" className="ml-2">
                                {filteredStudents.length} Students
                            </Badge>
                        </CardTitle>
                        <div className="flex items-center gap-2">
                            <Button type="button" variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-2" />
                                Export
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="min-w-32"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                {processing ? "Saving..." : "Save Attendance"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {filteredStudents.length === 0 ? (
                            <div className="text-center py-12">
                                <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                                <h3 className="text-lg font-medium text-foreground mb-2">
                                    No Students Found
                                </h3>
                                <p className="text-muted-foreground mb-4">
                                    {searchTerm
                                        ? "Try adjusting your search terms"
                                        : "No students match the current filters"}
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setSelectedStatus("all");
                                        setShowOnlyUnmarked(false);
                                    }}
                                >
                                    Clear Filters
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredStudents.map(
                                    (student, globalIndex) => {
                                        const originalIndex =
                                            students.findIndex(
                                                (s) => s.id === student.id
                                            );

                                        return (
                                            <div
                                                key={student.id}
                                                className="flex items-start space-x-4 p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors group"
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex items-center space-x-3">
                                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                                                                <Users className="h-6 w-6 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-foreground">
                                                                    {
                                                                        student.name
                                                                    }
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    ID:{" "}
                                                                    {
                                                                        student.admission_number
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <Badge
                                                            variant={
                                                                !data
                                                                    .attendance[
                                                                    originalIndex
                                                                ]?.status
                                                                    ? "outline"
                                                                    : data
                                                                          .attendance[
                                                                          originalIndex
                                                                      ]
                                                                          ?.status ===
                                                                      "present"
                                                                    ? "default"
                                                                    : data
                                                                          .attendance[
                                                                          originalIndex
                                                                      ]
                                                                          ?.status ===
                                                                      "late"
                                                                    ? "secondary"
                                                                    : data
                                                                          .attendance[
                                                                          originalIndex
                                                                      ]
                                                                          ?.status ===
                                                                      "excused"
                                                                    ? "outline"
                                                                    : data
                                                                          .attendance[
                                                                          originalIndex
                                                                      ]
                                                                          ?.status ===
                                                                      "half_day"
                                                                    ? "default"
                                                                    : "destructive"
                                                            }
                                                        >
                                                            {data.attendance[
                                                                originalIndex
                                                            ]?.status
                                                                ? data.attendance[
                                                                      originalIndex
                                                                  ].status.toUpperCase()
                                                                : "UNMARKED"}
                                                        </Badge>
                                                    </div>

                                                    {/* Quick Status Buttons */}
                                                    <div className="flex flex-wrap gap-2 mb-3">
                                                        {statusOptions.map(
                                                            (status) => (
                                                                <Button
                                                                    key={
                                                                        status.value
                                                                    }
                                                                    type="button"
                                                                    variant={
                                                                        data
                                                                            .attendance[
                                                                            originalIndex
                                                                        ]
                                                                            ?.status ===
                                                                        status.value
                                                                            ? "default"
                                                                            : "outline"
                                                                    }
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        handleStatusChange(
                                                                            originalIndex,
                                                                            status.value
                                                                        )
                                                                    }
                                                                    className={`flex items-center gap-2 ${
                                                                        data
                                                                            .attendance[
                                                                            originalIndex
                                                                        ]
                                                                            ?.status ===
                                                                        status.value
                                                                            ? "bg-opacity-20"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    <status.icon
                                                                        className={`h-3 w-3 ${status.color}`}
                                                                    />
                                                                    {
                                                                        status.label
                                                                    }
                                                                </Button>
                                                            )
                                                        )}
                                                    </div>

                                                    {/* Remarks */}
                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor={`remarks-${student.id}`}
                                                            className="text-sm"
                                                        >
                                                            Remarks (Optional)
                                                        </Label>
                                                        <Textarea
                                                            id={`remarks-${student.id}`}
                                                            placeholder="Add any notes, reasons for absence, or other comments..."
                                                            value={
                                                                data.attendance[
                                                                    originalIndex
                                                                ]?.remarks || ""
                                                            }
                                                            onChange={(e) =>
                                                                handleRemarksChange(
                                                                    originalIndex,
                                                                    e.target
                                                                        .value
                                                                )
                                                            }
                                                            className="resize-none"
                                                            rows={2}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                        )}

                        {/* Summary Footer */}
                        {filteredStudents.length > 0 && (
                            <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                                <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                                    <div className="text-center lg:text-left">
                                        <p className="font-medium text-foreground">
                                            Attendance Summary
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {presentCount} of {totalStudents}{" "}
                                            students present ({attendanceRate}%)
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-center gap-4">
                                        {statusOptions.map((status) => (
                                            <div
                                                key={status.value}
                                                className="flex items-center space-x-2 text-sm"
                                            >
                                                <div
                                                    className={`w-3 h-3 ${status.bgColor} rounded-full`}
                                                ></div>
                                                <span>
                                                    {status.label}:{" "}
                                                    {getStatusCount(
                                                        status.value
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </form>

            {/* Legend */}
            <Card className="mt-6 bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Attendance Legend
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
                        {statusOptions.map((status) => (
                            <div
                                key={status.value}
                                className="flex items-center space-x-2 p-2 rounded-lg bg-muted/30"
                            >
                                <status.icon
                                    className={`h-4 w-4 ${status.color}`}
                                />
                                <div>
                                    <p className="font-medium">
                                        {status.label}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {status.value === "present" &&
                                            "Student is in class"}
                                        {status.value === "absent" &&
                                            "Student is not present"}
                                        {status.value === "late" &&
                                            "Student arrived late"}
                                        {status.value === "excused" &&
                                            "Approved absence"}
                                        {status.value === "half_day" &&
                                            "Present for part of day"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </TeacherLayout>
    );
}
