import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    ClipboardList,
    Calendar,
    TrendingUp,
    Users,
    CheckCircle,
    XCircle,
    Clock,
    BarChart3,
    Download,
    Eye,
    AlertCircle,
} from "lucide-react";

export default function AttendanceIndex({
    stats,
    weeklyAttendance,
    classes,
    today,
}) {
    // Safe defaults for all props
    const safeStats = stats || {};
    const safeWeeklyAttendance = weeklyAttendance || [];
    const safeClasses = classes || [];
    const safeToday = today || new Date().toISOString().split("T")[0];

    const getStatusColor = (status) => {
        switch (status) {
            case "present":
                return "bg-green-100 text-green-800 border-green-200";
            case "absent":
                return "bg-red-100 text-red-800 border-red-200";
            case "late":
                return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "excused":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "half_day":
                return "bg-orange-100 text-orange-800 border-orange-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    // Get the first class for the "Mark Today's Attendance" button
    const firstClass = safeClasses.length > 0 ? safeClasses[0] : null;

    // Check which classes have attendance marked for today
    const classesWithTodayAttendance = safeClasses.filter(
        (classItem) => classItem.attendance_marked
    );

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Attendance Management
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Track and manage student attendance across all your
                            classes
                        </p>
                    </div>
                    {firstClass && (
                        <Button asChild>
                            <Link
                                href={route("teacher.attendance.today", {
                                    class: firstClass.id,
                                })}
                            >
                                <ClipboardList className="w-4 h-4 mr-2" />
                                Mark Today's Attendance
                            </Link>
                        </Button>
                    )}
                </div>
            }
        >
            <Head title="Attendance Management" />

            {/* Today's Status Alert */}
            {classesWithTodayAttendance.length > 0 && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <div>
                            <p className="text-sm font-medium text-green-800">
                                Attendance marked for{" "}
                                {classesWithTodayAttendance.length}{" "}
                                {classesWithTodayAttendance.length === 1
                                    ? "class"
                                    : "classes"}{" "}
                                today
                            </p>
                            <p className="text-sm text-green-600">
                                {classesWithTodayAttendance
                                    .map((c) => c.name)
                                    .join(", ")}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Today's Attendance
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {safeStats.todays_rate || 0}%
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {safeStats.todays_present || 0} present of{" "}
                                    {safeStats.total_students || 0}
                                </p>
                            </div>
                            <Calendar className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Weekly Average
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {safeStats.weekly_average || 0}%
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    This week
                                </p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Monthly Average
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {safeStats.monthly_average || 0}%
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    This month
                                </p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Classes
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {safeStats.total_classes || 0}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Active classes
                                </p>
                            </div>
                            <Users className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Attendance Records */}
                <div className="lg:col-span-2">
                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <ClipboardList className="w-5 h-5" />
                                Recent Attendance Records
                            </CardTitle>
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={route("teacher.attendance.reports")}
                                >
                                    View Reports
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {safeWeeklyAttendance.length > 0 ? (
                                    safeWeeklyAttendance.map(
                                        (record, index) => {
                                            const attendanceRate =
                                                record.total > 0
                                                    ? Math.round(
                                                          (record.present /
                                                              record.total) *
                                                              100
                                                      )
                                                    : 0;

                                            return (
                                                <div
                                                    key={`attendance-${record.date}-${index}`}
                                                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                                                >
                                                    <div className="flex items-center space-x-4">
                                                        <div
                                                            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                                                attendanceRate >=
                                                                90
                                                                    ? "bg-green-100"
                                                                    : attendanceRate >=
                                                                      80
                                                                    ? "bg-blue-100"
                                                                    : attendanceRate >=
                                                                      70
                                                                    ? "bg-yellow-100"
                                                                    : "bg-red-100"
                                                            }`}
                                                        >
                                                            <Calendar
                                                                className={`h-6 w-6 ${
                                                                    attendanceRate >=
                                                                    90
                                                                        ? "text-green-600"
                                                                        : attendanceRate >=
                                                                          80
                                                                        ? "text-blue-600"
                                                                        : attendanceRate >=
                                                                          70
                                                                        ? "text-yellow-600"
                                                                        : "text-red-600"
                                                                }`}
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">
                                                                {new Date(
                                                                    record.date
                                                                ).toLocaleDateString(
                                                                    "en-US",
                                                                    {
                                                                        weekday:
                                                                            "short",
                                                                        month: "short",
                                                                        day: "numeric",
                                                                    }
                                                                )}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">
                                                                {record.date ===
                                                                safeToday
                                                                    ? "Today"
                                                                    : record.date}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="flex items-center space-x-2 mb-2">
                                                            <Badge
                                                                variant="outline"
                                                                className={getStatusColor(
                                                                    "present"
                                                                )}
                                                            >
                                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                                {record.present}
                                                            </Badge>
                                                            <Badge
                                                                variant="outline"
                                                                className={getStatusColor(
                                                                    "absent"
                                                                )}
                                                            >
                                                                <XCircle className="h-3 w-3 mr-1" />
                                                                {record.absent}
                                                            </Badge>
                                                            <Badge
                                                                variant="outline"
                                                                className={getStatusColor(
                                                                    "late"
                                                                )}
                                                            >
                                                                <Clock className="h-3 w-3 mr-1" />
                                                                {record.late}
                                                            </Badge>
                                                        </div>
                                                        <p
                                                            className={`text-sm font-medium ${
                                                                attendanceRate >=
                                                                90
                                                                    ? "text-green-600"
                                                                    : attendanceRate >=
                                                                      80
                                                                    ? "text-blue-600"
                                                                    : attendanceRate >=
                                                                      70
                                                                    ? "text-yellow-600"
                                                                    : "text-red-600"
                                                            }`}
                                                        >
                                                            {attendanceRate}%
                                                            Attendance
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        }
                                    )
                                ) : (
                                    <div className="text-center py-8">
                                        <ClipboardList className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                                        <h3 className="text-lg font-medium text-foreground mb-2">
                                            No Attendance Records
                                        </h3>
                                        <p className="text-muted-foreground mb-4">
                                            Start marking attendance to see
                                            records here.
                                        </p>
                                        {firstClass && (
                                            <Button asChild>
                                                <Link
                                                    href={route(
                                                        "teacher.attendance.today",
                                                        { class: firstClass.id }
                                                    )}
                                                >
                                                    Mark Today's Attendance
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions and Class Overview */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="w-5 h-5" />
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {firstClass ? (
                                <Button
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "teacher.attendance.today",
                                            { class: firstClass.id }
                                        )}
                                    >
                                        <ClipboardList className="w-4 h-4 mr-2" />
                                        Mark Today's Attendance
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    className="w-full justify-start"
                                    disabled
                                >
                                    <ClipboardList className="w-4 h-4 mr-2" />
                                    No Classes Available
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route("teacher.attendance.reports")}
                                >
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    View Reports
                                </Link>
                            </Button>

                            {/* FIXED: Use the correct route for View History */}
                            {firstClass ? (
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "teacher.attendance.history",
                                            { class: firstClass.id }
                                        )}
                                    >
                                        <Calendar className="w-4 h-4 mr-2" />
                                        View History
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    disabled
                                >
                                    <Calendar className="w-4 h-4 mr-2" />
                                    View History
                                </Button>
                            )}

                            {/* <Button
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export Data
                            </Button> */}
                        </CardContent>
                    </Card>

                    {/* Class Overview */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                Class Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {safeClasses.length > 0 ? (
                                safeClasses.map((classItem) => (
                                    <div
                                        key={classItem.id}
                                        className="flex items-center justify-between p-3 border border-border rounded-lg hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div
                                                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                                    classItem.attendance_marked
                                                        ? "bg-green-100"
                                                        : "bg-muted"
                                                }`}
                                            >
                                                <Users
                                                    className={`h-4 w-4 ${
                                                        classItem.attendance_marked
                                                            ? "text-green-600"
                                                            : "text-foreground"
                                                    }`}
                                                />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {classItem.name}{" "}
                                                    {classItem.section
                                                        ? `- ${classItem.section}`
                                                        : ""}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {classItem.students_count}{" "}
                                                    students
                                                    {classItem.attendance_marked && (
                                                        <span className="text-green-600 ml-1">
                                                            • Marked today
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "teacher.attendance.today",
                                                        { class: classItem.id }
                                                    )}
                                                >
                                                    {classItem.attendance_marked
                                                        ? "Update"
                                                        : "Mark"}
                                                </Link>
                                            </Button>
                                            {/* FIXED: Use the correct route for class history */}
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "teacher.attendance.history",
                                                        { class: classItem.id }
                                                    )}
                                                >
                                                    <Eye className="h-3 w-3" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4">
                                    <Users className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                                    <p className="text-sm text-muted-foreground">
                                        No classes assigned
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Attendance Legend */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Eye className="w-5 h-5" />
                                Status Legend
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                    <span className="text-sm">Present</span>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={getStatusColor("present")}
                                >
                                    P
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <XCircle className="h-4 w-4 text-red-600" />
                                    <span className="text-sm">Absent</span>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={getStatusColor("absent")}
                                >
                                    A
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Clock className="h-4 w-4 text-yellow-600" />
                                    <span className="text-sm">Late</span>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={getStatusColor("late")}
                                >
                                    L
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <AlertCircle className="h-4 w-4 text-blue-600" />
                                    <span className="text-sm">Excused</span>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={getStatusColor("excused")}
                                >
                                    E
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Clock className="h-4 w-4 text-orange-600" />
                                    <span className="text-sm">Half Day</span>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={getStatusColor("half_day")}
                                >
                                    H
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TeacherLayout>
    );
}
