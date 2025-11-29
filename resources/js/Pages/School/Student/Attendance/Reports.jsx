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
import { Progress } from "@/Components/UI/progress";
import { TrendingUp, Calendar, Download, BarChart3 } from "lucide-react";

export default function AttendanceReports({ monthlyStats, overallStats }) {
    const safeMonthlyStats = monthlyStats || [];
    const safeOverallStats = overallStats || {
        total_days: 0,
        present_days: 0,
        attendance_rate: 0,
    };

    const getTrendIcon = (currentRate, previousRate) => {
        if (currentRate > previousRate) return "↗️";
        if (currentRate < previousRate) return "↘️";
        return "→";
    };

    const getTrendColor = (currentRate, previousRate) => {
        if (currentRate > previousRate) return "text-green-600";
        if (currentRate < previousRate) return "text-red-600";
        return "text-gray-600";
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Attendance Reports
                </h2>
            }
        >
            <Head title="Attendance Reports" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Attendance Reports
                        </h1>
                        <p className="text-gray-600">
                            Detailed analysis of your attendance patterns
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={route("student.attendance.index")}>
                            <Calendar className="h-4 w-4 mr-2" />
                            Current Month
                        </Link>
                    </Button>
                </div>

                {/* Overall Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-blue-600">
                                        Overall Attendance Rate
                                    </p>
                                    <p className="text-2xl font-bold text-blue-900">
                                        {safeOverallStats.attendance_rate}%
                                    </p>
                                    <p className="text-sm text-blue-700 mt-1">
                                        {safeOverallStats.present_days}/
                                        {safeOverallStats.total_days} days
                                    </p>
                                </div>
                                <TrendingUp className="h-8 w-8 text-blue-600" />
                            </div>
                            <Progress
                                value={safeOverallStats.attendance_rate}
                                className="mt-2 bg-blue-200"
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Total Days
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {safeOverallStats.total_days}
                                    </p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Recorded attendance
                                    </p>
                                </div>
                                <Calendar className="h-8 w-8 text-gray-600" />
                            </div>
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
                                        {safeOverallStats.present_days}
                                    </p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {safeOverallStats.total_days > 0
                                            ? Math.round(
                                                  (safeOverallStats.present_days /
                                                      safeOverallStats.total_days) *
                                                      100
                                              )
                                            : 0}
                                        % of total
                                    </p>
                                </div>
                                <BarChart3 className="h-8 w-8 text-gray-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Monthly Breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Monthly Performance
                        </CardTitle>
                        <CardDescription>
                            Your attendance rate over the past 6 months
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {safeMonthlyStats.length > 0 ? (
                            <div className="space-y-4">
                                {safeMonthlyStats.map((stat, index) => {
                                    const previousStat =
                                        safeMonthlyStats[index + 1];
                                    const trend = previousStat
                                        ? getTrendIcon(
                                              stat.attendance_rate,
                                              previousStat.attendance_rate
                                          )
                                        : "";
                                    const trendColor = previousStat
                                        ? getTrendColor(
                                              stat.attendance_rate,
                                              previousStat.attendance_rate
                                          )
                                        : "text-gray-600";

                                    return (
                                        <div
                                            key={stat.month}
                                            className="flex items-center justify-between"
                                        >
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-medium">
                                                        {stat.month}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm text-gray-600">
                                                            {stat.present_days}/
                                                            {stat.total_days}{" "}
                                                            days
                                                        </span>
                                                        <span
                                                            className={`text-sm font-medium ${trendColor}`}
                                                        >
                                                            {
                                                                stat.attendance_rate
                                                            }
                                                            % {trend}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Progress
                                                    value={stat.attendance_rate}
                                                    className={`h-2 ${
                                                        stat.attendance_rate >=
                                                        90
                                                            ? "bg-green-200"
                                                            : stat.attendance_rate >=
                                                              80
                                                            ? "bg-blue-200"
                                                            : stat.attendance_rate >=
                                                              70
                                                            ? "bg-yellow-200"
                                                            : "bg-red-200"
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No monthly data available</p>
                                <p className="text-sm mt-2">
                                    Attendance data will appear here as it
                                    becomes available
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Performance Analysis */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Attendance Trends */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Attendance Trends</CardTitle>
                            <CardDescription>
                                Analysis of your attendance patterns
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3 text-sm">
                                {safeOverallStats.attendance_rate >= 90 && (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                        <p className="text-green-800 font-medium">
                                            Excellent Attendance! 🎉
                                        </p>
                                        <p className="text-green-700 text-sm mt-1">
                                            You have maintained excellent
                                            attendance with{" "}
                                            {safeOverallStats.attendance_rate}%
                                            rate.
                                        </p>
                                    </div>
                                )}
                                {safeOverallStats.attendance_rate >= 80 &&
                                    safeOverallStats.attendance_rate < 90 && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                            <p className="text-blue-800 font-medium">
                                                Good Attendance 👍
                                            </p>
                                            <p className="text-blue-700 text-sm mt-1">
                                                You have good attendance at{" "}
                                                {
                                                    safeOverallStats.attendance_rate
                                                }
                                                %. Keep it up!
                                            </p>
                                        </div>
                                    )}
                                {safeOverallStats.attendance_rate >= 70 &&
                                    safeOverallStats.attendance_rate < 80 && (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                            <p className="text-yellow-800 font-medium">
                                                Needs Improvement ⚠️
                                            </p>
                                            <p className="text-yellow-700 text-sm mt-1">
                                                Your attendance is{" "}
                                                {
                                                    safeOverallStats.attendance_rate
                                                }
                                                %. Try to improve your
                                                attendance.
                                            </p>
                                        </div>
                                    )}
                                {safeOverallStats.attendance_rate < 70 && (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                        <p className="text-red-800 font-medium">
                                            Attention Required 🚨
                                        </p>
                                        <p className="text-red-700 text-sm mt-1">
                                            Your attendance is{" "}
                                            {safeOverallStats.attendance_rate}%.
                                            Please focus on regular attendance.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={route("student.attendance.index")}
                                    >
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Current Month View
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "student.attendance.history"
                                        )}
                                    >
                                        <TrendingUp className="h-4 w-4 mr-2" />
                                        Full History
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download Report
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </StudentLayout>
    );
}
