import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    UserCheck,
    Users,
    Calendar,
    TrendingUp,
    TrendingDown,
} from "lucide-react";

export default function AttendanceIndex({ children }) {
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

    // Safe data access helpers
    const getChildName = (child) => {
        if (!child.user) return "Unknown Student";
        return (
            `${child.user.first_name || ""} ${
                child.user.last_name || ""
            }`.trim() || "Unknown Student"
        );
    };

    const getChildInitials = (child) => {
        if (!child.user) return "??";
        const first = child.user.first_name?.[0] || "?";
        const last = child.user.last_name?.[0] || "?";
        return first + last;
    };

    // Get profile image URL or show placeholder
    const getProfileImage = (child) => {
        if (child.user?.profile_img) {
            return `/storage/${child.user.profile_img}`;
        }
        return null;
    };

    // Get class name with section
    const getClassName = (child) => {
        if (!child.class) return "No class assigned";
        if (typeof child.class === "string") {
            return child.class;
        }
        if (child.class.section) {
            return `${child.class.name} - ${child.class.section}`;
        }
        return child.class.name;
    };

    const getTodayAttendance = (child) => {
        // Handle both 'attendments' (typo) and proper structure
        if (child.attendments && child.attendments.status) {
            return child.attendments;
        }
        if (child.recent_attendance && child.recent_attendance.length > 0) {
            // Find today's attendance from recent_attendance
            const today = new Date().toISOString().split("T")[0];
            const todayAttendance = child.recent_attendance.find(
                (att) => att.date === today || att.date.includes(today)
            );
            return todayAttendance || null;
        }
        return null;
    };

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Children Attendance
                </h2>
            }
        >
            <Head title="Children Attendance" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Attendance Overview
                                </h1>
                                <p className="text-white/80 mt-2">
                                    Monitor your children's attendance records
                                    and patterns
                                </p>
                            </div>
                            <UserCheck className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Attendance Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {children &&
                        children.map((child) => {
                            const attendanceRate = child.attendance_rate || 0;
                            const todayAttendance = getTodayAttendance(child);

                            return (
                                <Card
                                    key={child.id}
                                    className="hover:shadow-lg transition-shadow"
                                >
                                    <CardContent className="p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center space-x-3">
                                                {/* Profile Image */}
                                                {getProfileImage(child) ? (
                                                    <img
                                                        src={getProfileImage(
                                                            child
                                                        )}
                                                        alt={getChildName(
                                                            child
                                                        )}
                                                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-12 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white font-semibold">
                                                        {getChildInitials(
                                                            child
                                                        )}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-semibold">
                                                        {getChildName(child)}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {getClassName(child)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Today's Attendance */}
                                        <div className="mb-4">
                                            <p className="text-sm text-muted-foreground mb-2">
                                                Today's Status
                                            </p>
                                            {todayAttendance ? (
                                                <Badge
                                                    className={getStatusColor(
                                                        todayAttendance.status
                                                    )}
                                                >
                                                    {todayAttendance.status
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        todayAttendance.status
                                                            .slice(1)
                                                            .replace("_", " ")}
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    No record
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Attendance Rate */}
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">
                                                Attendance Rate
                                            </span>
                                            <div className="flex items-center space-x-2">
                                                {attendanceRate >= 90 ? (
                                                    <TrendingUp className="h-4 w-4 text-green-600" />
                                                ) : (
                                                    <TrendingDown className="h-4 w-4 text-red-600" />
                                                )}
                                                <span
                                                    className={`font-semibold ${
                                                        attendanceRate >= 90
                                                            ? "text-green-600"
                                                            : attendanceRate >=
                                                              75
                                                            ? "text-yellow-600"
                                                            : "text-red-600"
                                                    }`}
                                                >
                                                    {attendanceRate}%
                                                </span>
                                            </div>
                                        </div>

                                        {/* Stats Summary */}
                                        <div className="mt-2 text-xs text-muted-foreground">
                                            <div className="flex justify-between">
                                                <span>Present:</span>
                                                <span>
                                                    {child.present_days || 0}/
                                                    {child.total_days || 0} days
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Absent:</span>
                                                <span>
                                                    {child.absent_days || 0}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Late:</span>
                                                <span>
                                                    {child.late_days || 0}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex space-x-2 mt-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "guardian.attendance.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Details
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "guardian.attendance.history",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    <Calendar className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                </div>

                {/* Overall Statistics */}
                {children && children.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Attendance Statistics
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {Math.round(
                                            children.reduce(
                                                (sum, child) =>
                                                    sum +
                                                    (child.attendance_rate ||
                                                        0),
                                                0
                                            ) / children.length
                                        )}
                                        %
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Average Attendance Rate
                                    </p>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {children.reduce(
                                            (sum, child) =>
                                                sum + (child.present_days || 0),
                                            0
                                        )}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Total Present Days
                                    </p>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">
                                        {children.reduce(
                                            (sum, child) =>
                                                sum + (child.absent_days || 0),
                                            0
                                        )}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Total Absent Days
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Empty State */}
                {(!children || children.length === 0) && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                                No Children Found
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                There are no children registered under your
                                account yet.
                            </p>
                            <Button asChild>
                                <Link href={route("guardian.dashboard")}>
                                    Back to Dashboard
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </GuardianLayout>
    );
}
