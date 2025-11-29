import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    Users,
    BookOpen,
    CheckCircle,
    Calendar,
    User,
    GraduationCap,
    FileText,
    Clock,
    TrendingUp,
    AlertCircle,
    Eye,
    ClipboardList,
} from "lucide-react";

// Chart.js components
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

export default function TeacherDashboard({
    stats,
    upcomingClasses,
    recentAssignments,
    classes,
}) {
    // Attendance Chart Data
    const attendanceData = {
        labels: stats.attendance_data?.labels || [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
        ],
        datasets: [
            {
                label: "Attendance Rate (%)",
                data: stats.attendance_data?.data || [92, 88, 95, 90, 93],
                backgroundColor: "rgba(59, 130, 246, 0.8)",
                borderColor: "rgba(59, 130, 246, 1)",
                borderWidth: 2,
                borderRadius: 6,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
                labels: {
                    color: "rgb(156, 163, 175)",
                    font: {
                        size: 12,
                    },
                },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleColor: "white",
                bodyColor: "white",
            },
        },
        scales: {
            x: {
                grid: {
                    color: "rgba(75, 85, 99, 0.2)",
                },
                ticks: {
                    color: "rgb(156, 163, 175)",
                },
            },
            y: {
                beginAtZero: true,
                max: 100,
                grid: {
                    color: "rgba(75, 85, 99, 0.2)",
                },
                ticks: {
                    color: "rgb(156, 163, 175)",
                    callback: function (value) {
                        return value + "%";
                    },
                },
            },
        },
    };

    // Classes Distribution Chart
    const classesData = {
        labels: ["Completed", "Ongoing", "Upcoming"],
        datasets: [
            {
                data: [
                    stats.completed_classes || 0,
                    stats.todays_classes - stats.completed_classes || 0,
                    3,
                ],
                backgroundColor: [
                    "rgba(34, 197, 94, 0.8)",
                    "rgba(59, 130, 246, 0.8)",
                    "rgba(249, 115, 22, 0.8)",
                ],
                borderColor: [
                    "rgba(34, 197, 94, 1)",
                    "rgba(59, 130, 246, 1)",
                    "rgba(249, 115, 22, 1)",
                ],
                borderWidth: 2,
            },
        ],
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    color: "rgb(156, 163, 175)",
                    padding: 20,
                },
            },
        },
        cutout: "70%",
    };

    // Format time for upcoming classes
    const formatTime = (timeString) => {
        if (!timeString) return "";
        const [hours, minutes] = timeString.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    // Get first class for attendance link
    const firstClass = classes && classes.length > 0 ? classes[0] : null;

    return (
        <TeacherLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    Teacher Dashboard
                </h2>
            }
        >
            <Head title="Teacher Dashboard" />

            {/* Welcome Banner */}
            <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0 mb-6 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                Welcome back, {stats.teacher_name}!
                            </h1>
                            <p className="text-white/80 mt-2">
                                You have {stats.todays_classes || 0} classes
                                today and {stats.pending_assignments || 0}{" "}
                                assignments to grade.
                            </p>
                            <div className="flex items-center gap-4 mt-4">
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <Users className="h-3 w-3 mr-1" />
                                    {stats.total_students || 0} Students
                                </Badge>
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <BookOpen className="h-3 w-3 mr-1" />
                                    {stats.total_classes || 0} Classes
                                </Badge>
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <GraduationCap className="h-3 w-3 mr-1" />
                                    {stats.active_subjects || 0} Subjects
                                </Badge>
                            </div>
                        </div>
                        <div className="hidden md:block">
                            <GraduationCap className="h-16 w-16 text-white opacity-80" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Today's Classes
                        </CardTitle>
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.todays_classes || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.completed_classes || 0} completed •{" "}
                            {stats.todays_classes - stats.completed_classes ||
                                0}{" "}
                            remaining
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Total Students
                        </CardTitle>
                        <Users className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_students || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.present_today || 0} present today
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Assignments Due
                        </CardTitle>
                        <FileText className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.pending_assignments || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.graded_assignments || 0} graded
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Attendance Rate
                        </CardTitle>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.attendance_rate || 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            This week's average
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Attendance Chart */}
                <div className="lg:col-span-2">
                    <Card className="bg-card border-border h-full">
                        <CardHeader>
                            <CardTitle className="text-foreground flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Weekly Attendance Rate
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                {stats.attendance_data?.data?.some(
                                    (val) => val > 0
                                ) ? (
                                    <Bar
                                        data={attendanceData}
                                        options={chartOptions}
                                    />
                                ) : (
                                    <div className="h-80 flex flex-col items-center justify-center text-muted-foreground">
                                        <AlertCircle className="h-12 w-12 mb-4 opacity-50" />
                                        <p className="text-lg font-medium">
                                            No attendance data available
                                        </p>
                                        <p className="text-sm mt-2">
                                            Data will appear here as it becomes
                                            available
                                        </p>
                                        {firstClass ? (
                                            <Button className="mt-4" asChild>
                                                <Link
                                                    href={route(
                                                        "teacher.attendance.today",
                                                        { class: firstClass.id }
                                                    )}
                                                >
                                                    Start Marking Attendance
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button className="mt-4" asChild>
                                                <Link
                                                    href={route(
                                                        "teacher.attendance.index"
                                                    )}
                                                >
                                                    View Attendance
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Classes Distribution */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            Today's Classes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 mb-4">
                            <Doughnut
                                data={classesData}
                                options={doughnutOptions}
                            />
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">
                                    Completed
                                </span>
                                <span className="font-medium text-green-600">
                                    {stats.completed_classes || 0}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">
                                    Ongoing
                                </span>
                                <span className="font-medium text-blue-600">
                                    {Math.max(
                                        0,
                                        (stats.todays_classes || 0) -
                                            (stats.completed_classes || 0)
                                    )}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">
                                    Upcoming
                                </span>
                                <span className="font-medium text-orange-600">
                                    {upcomingClasses?.filter(
                                        (c) => c.status === "upcoming"
                                    ).length || 0}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Upcoming Classes */}
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Today's Schedule
                        </CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("teacher.timetable.daily")}>
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {upcomingClasses && upcomingClasses.length > 0 ? (
                            <div className="space-y-4">
                                {upcomingClasses.map((classItem) => (
                                    <div
                                        key={classItem.id}
                                        className={`flex items-center justify-between p-3 border rounded-lg transition-all ${
                                            classItem.status === "completed"
                                                ? "border-green-200 bg-green-50"
                                                : classItem.status === "ongoing"
                                                ? "border-blue-200 bg-blue-50"
                                                : "border-border hover:shadow-md"
                                        }`}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    classItem.status ===
                                                    "completed"
                                                        ? "bg-green-100 text-green-600"
                                                        : classItem.status ===
                                                          "ongoing"
                                                        ? "bg-blue-100 text-blue-600"
                                                        : "bg-orange-100 text-orange-600"
                                                }`}
                                            >
                                                <BookOpen className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">
                                                    {classItem.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {classItem.subject}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-foreground">
                                                {formatTime(
                                                    classItem.start_time
                                                )}{" "}
                                                -{" "}
                                                {formatTime(classItem.end_time)}
                                            </p>
                                            <Badge
                                                variant={
                                                    classItem.status ===
                                                    "completed"
                                                        ? "default"
                                                        : classItem.status ===
                                                          "ongoing"
                                                        ? "default"
                                                        : "outline"
                                                }
                                                className={
                                                    classItem.status ===
                                                    "completed"
                                                        ? "bg-green-100 text-green-800 border-green-200"
                                                        : classItem.status ===
                                                          "ongoing"
                                                        ? "bg-blue-100 text-blue-800 border-blue-200"
                                                        : "bg-orange-100 text-orange-800 border-orange-200"
                                                }
                                            >
                                                {classItem.status ===
                                                "completed"
                                                    ? "Completed"
                                                    : classItem.status ===
                                                      "ongoing"
                                                    ? "In Progress"
                                                    : "Upcoming"}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No classes scheduled for today</p>
                                <p className="text-sm mt-2">
                                    Enjoy your free day!
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Assignments */}
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Recent Assignments
                        </CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("teacher.assignments.index")}>
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentAssignments && recentAssignments.length > 0 ? (
                            <div className="space-y-4">
                                {recentAssignments.map((assignment) => (
                                    <div
                                        key={assignment.id}
                                        className="flex items-center justify-between p-3 border border-border rounded-lg hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    assignment.status ===
                                                    "overdue"
                                                        ? "bg-red-100 text-red-600"
                                                        : "bg-green-100 text-green-600"
                                                }`}
                                            >
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-foreground">
                                                    {assignment.title}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {assignment.class_name}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p
                                                className={`text-sm font-medium ${
                                                    assignment.status ===
                                                    "overdue"
                                                        ? "text-red-600"
                                                        : "text-foreground"
                                                }`}
                                            >
                                                {assignment.due_date}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge
                                                    variant={
                                                        assignment.status ===
                                                        "overdue"
                                                            ? "destructive"
                                                            : assignment.submitted_count ===
                                                              assignment.total_students
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                >
                                                    {assignment.submitted_count}
                                                    /{assignment.total_students}{" "}
                                                    submitted
                                                </Badge>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route(
                                                            "teacher.assignments.show",
                                                            assignment.id
                                                        )}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No recent assignments</p>
                                <p className="text-sm mt-2">
                                    Create your first assignment to get started
                                </p>
                                <Button className="mt-4" asChild>
                                    <Link
                                        href={route(
                                            "teacher.assignments.create"
                                        )}
                                    >
                                        Create Assignment
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="mt-6 bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-foreground flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Quick Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {firstClass ? (
                            <Button
                                variant="outline"
                                className="h-16 flex-col"
                                asChild
                            >
                                <Link
                                    href={route("teacher.attendance.today", {
                                        class: firstClass.id,
                                    })}
                                >
                                    <ClipboardList className="h-5 w-5 mb-1" />
                                    <span>Take Attendance</span>
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                className="h-16 flex-col"
                                disabled
                            >
                                <ClipboardList className="h-5 w-5 mb-1" />
                                <span>No Classes</span>
                            </Button>
                        )}

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("teacher.assignments.create")}>
                                <FileText className="h-5 w-5 mb-1" />
                                <span>Create Assignment</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("teacher.classes.index")}>
                                <BookOpen className="h-5 w-5 mb-1" />
                                <span>View Classes</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("teacher.timetable.index")}>
                                <Calendar className="h-5 w-5 mb-1" />
                                <span>View Timetable</span>
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </TeacherLayout>
    );
}
