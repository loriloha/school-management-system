import StudentLayout from "@/Layouts/StudentLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Progress } from "@/Components/UI/progress";
import {
    Calendar,
    TrendingUp,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
} from "lucide-react";

export default function AttendanceIndex({ attendance, stats, currentMonth }) {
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
                return "bg-purple-100 text-purple-800 border-purple-200";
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

    const getStatusText = (status) => {
        return status
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Attendance
                </h2>
            }
        >
            <Head title="Attendance" />

            <div className="space-y-6">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-green-600">
                                        Attendance Rate
                                    </p>
                                    <p className="text-2xl font-bold text-green-900">
                                        {stats.attendance_rate}%
                                    </p>
                                </div>
                                <TrendingUp className="h-8 w-8 text-green-600" />
                            </div>
                            <Progress
                                value={stats.attendance_rate}
                                className="mt-2 bg-green-200"
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Present Days
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {stats.present_days}
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Absent Days
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {stats.absent_days}
                                    </p>
                                </div>
                                <XCircle className="h-8 w-8 text-red-600" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Late Days
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {stats.late_days}
                                    </p>
                                </div>
                                <Clock className="h-8 w-8 text-yellow-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Monthly Calendar View */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Attendance for {currentMonth}
                            </CardTitle>
                            <CardDescription>
                                Your daily attendance record for this month
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-7 gap-2">
                                {/* Day headers */}
                                {[
                                    "Sun",
                                    "Mon",
                                    "Tue",
                                    "Wed",
                                    "Thu",
                                    "Fri",
                                    "Sat",
                                ].map((day) => (
                                    <div
                                        key={day}
                                        className="text-center text-sm font-medium text-gray-500 p-2"
                                    >
                                        {day}
                                    </div>
                                ))}

                                {/* Calendar days */}
                                {Object.entries(attendance).map(
                                    ([date, records]) => {
                                        const dayDate = new Date(date);
                                        const dayOfWeek = dayDate.getDay();
                                        const dayOfMonth = dayDate.getDate();
                                        const status = records[0]?.status; // Take first record's status

                                        return (
                                            <div
                                                key={date}
                                                className={`p-2 rounded-lg text-center ${
                                                    status === "present"
                                                        ? "bg-green-100 border border-green-200"
                                                        : status === "absent"
                                                        ? "bg-red-100 border border-red-200"
                                                        : status === "late"
                                                        ? "bg-yellow-100 border border-yellow-200"
                                                        : status === "excused"
                                                        ? "bg-blue-100 border border-blue-200"
                                                        : status === "half_day"
                                                        ? "bg-purple-100 border border-purple-200"
                                                        : "bg-gray-100 border border-gray-200"
                                                }`}
                                            >
                                                <div className="text-sm font-medium">
                                                    {dayOfMonth}
                                                </div>
                                                {status && (
                                                    <div
                                                        className={`w-2 h-2 mx-auto mt-1 rounded-full ${
                                                            status === "present"
                                                                ? "bg-green-500"
                                                                : status ===
                                                                  "absent"
                                                                ? "bg-red-500"
                                                                : status ===
                                                                  "late"
                                                                ? "bg-yellow-500"
                                                                : status ===
                                                                  "excused"
                                                                ? "bg-blue-500"
                                                                : status ===
                                                                  "half_day"
                                                                ? "bg-purple-500"
                                                                : "bg-gray-500"
                                                        }`}
                                                    ></div>
                                                )}
                                            </div>
                                        );
                                    }
                                )}
                            </div>

                            {/* Legend */}
                            <div className="mt-6 flex flex-wrap gap-4 text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <span>Present</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                    <span>Absent</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                    <span>Late</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    <span>Excused</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                    <span>Half Day</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Attendance */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Attendance</CardTitle>
                            <CardDescription>
                                Last 10 attendance records
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {Object.entries(attendance)
                                    .slice(0, 10)
                                    .map(([date, records]) => (
                                        <div
                                            key={date}
                                            className="flex items-center justify-between p-2 border rounded-lg"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {new Date(
                                                        date
                                                    ).toLocaleDateString(
                                                        "en-US",
                                                        {
                                                            weekday: "short",
                                                            month: "short",
                                                            day: "numeric",
                                                        }
                                                    )}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {records[0]?.class?.name}
                                                </p>
                                            </div>
                                            <Badge
                                                variant="outline"
                                                className={getStatusColor(
                                                    records[0]?.status
                                                )}
                                            >
                                                <span className="flex items-center gap-1">
                                                    {getStatusIcon(
                                                        records[0]?.status
                                                    )}
                                                    {getStatusText(
                                                        records[0]?.status
                                                    )}
                                                </span>
                                            </Badge>
                                        </div>
                                    ))}
                            </div>
                            <Button
                                variant="outline"
                                className="w-full mt-4"
                                asChild
                            >
                                <Link
                                    href={route("student.attendance.history")}
                                >
                                    View Full History
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link
                                    href={route("student.attendance.history")}
                                >
                                    <Calendar className="h-5 w-5" />
                                    <span>View History</span>
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link
                                    href={route("student.attendance.reports")}
                                >
                                    <TrendingUp className="h-5 w-5" />
                                    <span>View Reports</span>
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
