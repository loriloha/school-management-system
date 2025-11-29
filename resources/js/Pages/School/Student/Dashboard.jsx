import StudentLayout from "@/Layouts/StudentLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    BookOpen,
    Calendar,
    FileText,
    ClipboardList,
    Award,
    Clock,
    CheckCircle,
    Users,
} from "lucide-react";

export default function Dashboard({
    stats,
    todaysClasses,
    pendingAssignments,
}) {
    const getStatusColor = (status) => {
        switch (status) {
            case "completed":
                return "bg-green-100 text-green-800 border-green-200";
            case "ongoing":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "upcoming":
                return "bg-gray-100 text-gray-800 border-gray-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "completed":
                return <CheckCircle className="w-4 h-4" />;
            case "ongoing":
                return <Clock className="w-4 h-4" />;
            case "upcoming":
                return <Calendar className="w-4 h-4" />;
            default:
                return <Calendar className="w-4 h-4" />;
        }
    };

    const getSubmissionColor = (isSubmitted, status) => {
        if (!isSubmitted) return "bg-red-100 text-red-800 border-red-200";
        if (status === "graded")
            return "bg-green-100 text-green-800 border-green-200";
        return "bg-blue-100 text-blue-800 border-blue-200";
    };

    const formatTime = (timeString) => {
        if (!timeString) return "";
        const [hours, minutes] = timeString.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Student Dashboard
                </h2>
            }
        >
            <Head title="Student Dashboard" />

            {/* Welcome Banner */}
            <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0 mb-6 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                Welcome back, {stats.student_name}!
                            </h1>
                            <p className="text-white/80 mt-2">
                                You are in {stats.class_name} and have{" "}
                                {stats.pending_assignments} assignments due.
                            </p>
                            <div className="flex items-center gap-4 mt-4">
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <BookOpen className="h-3 w-3 mr-1" />
                                    {stats.total_subjects} Subjects
                                </Badge>
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <ClipboardList className="h-3 w-3 mr-1" />
                                    {stats.attendance_rate}% Attendance
                                </Badge>
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <FileText className="h-3 w-3 mr-1" />
                                    {stats.pending_assignments} Pending
                                </Badge>
                            </div>
                        </div>
                        <div className="hidden md:block">
                            <Users className="h-16 w-16 text-white opacity-80" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Today's Classes
                        </CardTitle>
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {todaysClasses.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {
                                todaysClasses.filter(
                                    (c) => c.status === "completed"
                                ).length
                            }{" "}
                            completed
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Attendance Rate
                        </CardTitle>
                        <ClipboardList className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.attendance_rate}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.present_days}/{stats.total_days} days
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pending Assignments
                        </CardTitle>
                        <FileText className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.pending_assignments}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {
                                pendingAssignments.filter((a) => a.is_submitted)
                                    .length
                            }{" "}
                            submitted
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Subjects
                        </CardTitle>
                        <BookOpen className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_subjects}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Current semester
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Today's Classes */}
                <Card className="bg-white border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Today's Schedule
                        </CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("student.timetable.daily")}>
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {todaysClasses.length > 0 ? (
                            <div className="space-y-4">
                                {todaysClasses.map((classItem) => (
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
                                                    {classItem.subject}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {classItem.teacher}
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
                                                variant="outline"
                                                className={getStatusColor(
                                                    classItem.status
                                                )}
                                            >
                                                <span className="flex items-center gap-1">
                                                    {getStatusIcon(
                                                        classItem.status
                                                    )}
                                                    {classItem.status
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        classItem.status.slice(
                                                            1
                                                        )}
                                                </span>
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

                {/* Pending Assignments */}
                <Card className="bg-white border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Pending Assignments
                        </CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("student.assignments.index")}>
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {pendingAssignments.length > 0 ? (
                            <div className="space-y-4">
                                {pendingAssignments.map((assignment) => (
                                    <div
                                        key={assignment.id}
                                        className="flex items-center justify-between p-3 border border-border rounded-lg hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    assignment.is_submitted
                                                        ? "bg-green-100 text-green-600"
                                                        : "bg-red-100 text-red-600"
                                                }`}
                                            >
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-foreground">
                                                    {assignment.title}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {assignment.subject} •{" "}
                                                    {assignment.teacher}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p
                                                className={`text-sm font-medium ${
                                                    !assignment.is_submitted &&
                                                    new Date(
                                                        assignment.due_date
                                                    ) < new Date()
                                                        ? "text-red-600"
                                                        : "text-foreground"
                                                }`}
                                            >
                                                {assignment.due_date}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge
                                                    variant="outline"
                                                    className={getSubmissionColor(
                                                        assignment.is_submitted,
                                                        assignment.submission_status
                                                    )}
                                                >
                                                    {assignment.is_submitted
                                                        ? assignment.submission_status ===
                                                          "graded"
                                                            ? `Graded: ${assignment.grade}`
                                                            : "Submitted"
                                                        : "Pending"}
                                                </Badge>
                                                {!assignment.is_submitted && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={route(
                                                                "student.assignments.submit",
                                                                assignment.id
                                                            )}
                                                        >
                                                            Submit
                                                        </Link>
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No pending assignments</p>
                                <p className="text-sm mt-2">All caught up!</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="mt-6 bg-white border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Quick Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("student.classes.index")}>
                                <BookOpen className="h-5 w-5 mb-1" />
                                <span>My Classes</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("student.timetable.index")}>
                                <Calendar className="h-5 w-5 mb-1" />
                                <span>View Timetable</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("student.assignments.index")}>
                                <FileText className="h-5 w-5 mb-1" />
                                <span>Assignments</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("student.attendance.index")}>
                                <ClipboardList className="h-5 w-5 mb-1" />
                                <span>Attendance</span>
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </StudentLayout>
    );
}
