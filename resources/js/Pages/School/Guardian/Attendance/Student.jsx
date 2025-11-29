import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    UserCheck,
    ArrowLeft,
    Calendar,
    TrendingUp,
    TrendingDown,
} from "lucide-react";

export default function AttendanceStudent({ child, attendance }) {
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
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const calculateStats = () => {
        const present = attendance.filter((a) => a.status === "present").length;
        const absent = attendance.filter((a) => a.status === "absent").length;
        const late = attendance.filter((a) => a.status === "late").length;
        const total = attendance.length;
        const rate = total > 0 ? Math.round((present / total) * 100) : 0;

        return { present, absent, late, total, rate };
    };

    const stats = calculateStats();

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.attendance.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Attendance
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                {child.user.first_name}'s Attendance
                            </h2>
                            <p className="text-sm text-gray-600">
                                {child.class?.name} • Last 30 days
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`${child.user.first_name}'s Attendance`} />

            <div className="space-y-6">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Attendance Rate
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {stats.rate}%
                                    </p>
                                </div>
                                {stats.rate >= 90 ? (
                                    <TrendingUp className="h-8 w-8 text-green-500" />
                                ) : (
                                    <TrendingDown className="h-8 w-8 text-red-500" />
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Present
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {stats.present}
                                    </p>
                                </div>
                                <UserCheck className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Absent
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {stats.absent}
                                    </p>
                                </div>
                                <UserCheck className="h-8 w-8 text-red-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Late
                                    </p>
                                    <p className="text-2xl font-bold text-yellow-600">
                                        {stats.late}
                                    </p>
                                </div>
                                <UserCheck className="h-8 w-8 text-yellow-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Attendance Records */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Attendance History
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {attendance.length > 0 ? (
                            <div className="space-y-3">
                                {attendance.map((record) => (
                                    <div
                                        key={record.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="text-sm font-medium w-24">
                                                {new Date(
                                                    record.date
                                                ).toLocaleDateString()}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium">
                                                    {record.remarks ||
                                                        "No remarks"}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Recorded by:{" "}
                                                    {record.recorded_by_name}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge
                                            className={getStatusColor(
                                                record.status
                                            )}
                                        >
                                            {record.status
                                                .charAt(0)
                                                .toUpperCase() +
                                                record.status.slice(1)}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No attendance records found</p>
                                <p className="text-sm mt-2">
                                    Attendance records will appear here once
                                    available
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex justify-between">
                    <Button variant="outline" asChild>
                        <Link
                            href={route(
                                "guardian.attendance.history",
                                child.id
                            )}
                        >
                            View Full History
                        </Link>
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={route("guardian.children.show", child.id)}>
                            Back to Child Profile
                        </Link>
                    </Button>
                </div>
            </div>
        </GuardianLayout>
    );
}
