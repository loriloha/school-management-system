import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link, router } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    ClipboardList,
    ArrowLeft,
    Calendar,
    TrendingUp,
    Users,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    Download,
} from "lucide-react";
import { useState } from "react";

export default function ClassAttendance({ class: classData, attendance }) {
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0]
    );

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

    const getStatusIcon = (status) => {
        switch (status) {
            case "present":
                return <CheckCircle className="h-4 w-4" />;
            case "absent":
                return <XCircle className="h-4 w-4" />;
            case "late":
                return <Clock className="h-4 w-4" />;
            case "excused":
                return <AlertCircle className="h-4 w-4" />;
            case "half_day":
                return <Clock className="h-4 w-4" />;
            default:
                return <AlertCircle className="h-4 w-4" />;
        }
    };

    // Calculate attendance statistics
    const totalRecords = attendance.length;
    const presentDays = attendance.filter((a) => a.present > 0).length;
    const averageAttendance =
        totalRecords > 0
            ? Math.round(
                  (attendance.reduce(
                      (sum, day) => sum + day.present / day.total,
                      0
                  ) /
                      totalRecords) *
                      100
              )
            : 0;

    const recentAttendance = attendance.slice(0, 10);

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.classes.show",
                                    classData.id
                                )}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Class
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Attendance - {classData.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                View attendance history and statistics
                            </p>
                        </div>
                    </div>
                    <Button asChild>
                        <Link
                            href={route(
                                "teacher.attendance.today",
                                classData.id
                            )}
                        >
                            <ClipboardList className="w-4 h-4 mr-2" />
                            Take Today's Attendance
                        </Link>
                    </Button>
                </div>
            }
        >
            <Head title={`Attendance - ${classData.name}`} />

            {/* Attendance Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Records
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {totalRecords}
                                </p>
                            </div>
                            <Calendar className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Days with Data
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {presentDays}
                                </p>
                            </div>
                            <CheckCircle className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Average Attendance
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {averageAttendance}%
                                </p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Class Size
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {attendance[0]?.total || 0}
                                </p>
                            </div>
                            <Users className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Attendance History Table */}
                <div className="lg:col-span-2">
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ClipboardList className="w-5 h-5" />
                                Attendance History (Last 30 Days)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Present</TableHead>
                                        <TableHead>Absent</TableHead>
                                        <TableHead>Late</TableHead>
                                        <TableHead>Attendance Rate</TableHead>
                                        <TableHead className="text-right">
                                            Status
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentAttendance.map((record, index) => {
                                        const attendanceRate = Math.round(
                                            (record.present / record.total) *
                                                100
                                        );
                                        const getOverallStatus = (rate) => {
                                            if (rate >= 90) return "present";
                                            if (rate >= 75) return "late";
                                            if (rate >= 50) return "half_day";
                                            return "absent";
                                        };

                                        return (
                                            <TableRow key={index}>
                                                <TableCell className="font-medium">
                                                    {new Date(
                                                        record.date
                                                    ).toLocaleDateString(
                                                        "en-US",
                                                        {
                                                            weekday: "short",
                                                            year: "numeric",
                                                            month: "short",
                                                            day: "numeric",
                                                        }
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium text-green-600">
                                                        {record.present}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium text-red-600">
                                                        {record.absent}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium text-yellow-600">
                                                        {record.late}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-16 bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className={`h-2 rounded-full ${
                                                                    attendanceRate >=
                                                                    90
                                                                        ? "bg-green-500"
                                                                        : attendanceRate >=
                                                                          75
                                                                        ? "bg-yellow-500"
                                                                        : attendanceRate >=
                                                                          50
                                                                        ? "bg-orange-500"
                                                                        : "bg-red-500"
                                                                }`}
                                                                style={{
                                                                    width: `${attendanceRate}%`,
                                                                }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-sm font-medium">
                                                            {attendanceRate}%
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Badge
                                                        variant="outline"
                                                        className={getStatusColor(
                                                            getOverallStatus(
                                                                attendanceRate
                                                            )
                                                        )}
                                                    >
                                                        {getOverallStatus(
                                                            attendanceRate
                                                        )
                                                            .charAt(0)
                                                            .toUpperCase() +
                                                            getOverallStatus(
                                                                attendanceRate
                                                            )
                                                                .slice(1)
                                                                .replace(
                                                                    "_",
                                                                    " "
                                                                )}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>

                            {recentAttendance.length === 0 && (
                                <div className="text-center py-12">
                                    <ClipboardList className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                                    <h3 className="text-lg font-medium text-foreground mb-2">
                                        No Attendance Records
                                    </h3>
                                    <p className="text-muted-foreground mb-4">
                                        Attendance records will appear here once
                                        you start marking attendance for this
                                        class.
                                    </p>
                                    <Button asChild>
                                        <Link
                                            href={route(
                                                "teacher.attendance.today",
                                                classData.id
                                            )}
                                        >
                                            Start Marking Attendance
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Attendance Summary and Actions */}
                <div className="space-y-6">
                    {/* Quick Summary */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="w-5 h-5" />
                                Quick Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Best Attendance
                                    </span>
                                    <span className="font-medium">
                                        {attendance.length > 0
                                            ? Math.max(
                                                  ...attendance.map((a) =>
                                                      Math.round(
                                                          (a.present /
                                                              a.total) *
                                                              100
                                                      )
                                                  )
                                              ) + "%"
                                            : "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Worst Attendance
                                    </span>
                                    <span className="font-medium">
                                        {attendance.length > 0
                                            ? Math.min(
                                                  ...attendance.map((a) =>
                                                      Math.round(
                                                          (a.present /
                                                              a.total) *
                                                              100
                                                      )
                                                  )
                                              ) + "%"
                                            : "N/A"}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Consistency
                                    </span>
                                    <span className="font-medium">
                                        {attendance.length > 0
                                            ? (
                                                  (attendance.filter(
                                                      (a) =>
                                                          a.present / a.total >=
                                                          0.8
                                                  ).length /
                                                      attendance.length) *
                                                  100
                                              ).toFixed(0) + "%"
                                            : "N/A"}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="w-5 h-5" />
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button className="w-full justify-start" asChild>
                                <Link
                                    href={route(
                                        "teacher.attendance.today",
                                        classData.id
                                    )}
                                >
                                    <ClipboardList className="w-4 h-4 mr-2" />
                                    Mark Today's Attendance
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route(
                                        "teacher.attendance.history",
                                        classData.id
                                    )}
                                >
                                    <Calendar className="w-4 h-4 mr-2" />
                                    View Full History
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export Report
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Legend */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertCircle className="w-5 h-5" />
                                Status Legend
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                    <span className="text-sm">
                                        Present (90-100%)
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Clock className="h-4 w-4 text-yellow-600" />
                                    <span className="text-sm">
                                        Good (75-89%)
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Clock className="h-4 w-4 text-orange-600" />
                                    <span className="text-sm">
                                        Fair (50-74%)
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <XCircle className="h-4 w-4 text-red-600" />
                                    <span className="text-sm">
                                        Poor (&lt;50%)
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TeacherLayout>
    );
}
