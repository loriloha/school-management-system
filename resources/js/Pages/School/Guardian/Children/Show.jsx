import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/UI/tabs";
import {
    Users,
    BookOpen,
    UserCheck,
    Award,
    Calendar,
    FileText,
    CreditCard,
    ArrowLeft,
    Phone,
    Mail,
    MapPin,
    TrendingUp,
    TrendingDown,
    Clock,
    CheckCircle,
    AlertTriangle,
    User,
} from "lucide-react";

export default function ChildrenShow({
    child,
    attendanceStats,
    recentGrades,
    pendingAssignments,
    todaysClasses,
    subjectAverages,
}) {
    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800";
            case "inactive":
                return "bg-red-100 text-red-800";
            case "graduated":
                return "bg-blue-100 text-blue-800";
            case "transferred":
                return "bg-purple-100 text-purple-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getGradeColor = (grade) => {
        if (grade >= 90) return "text-green-600";
        if (grade >= 80) return "text-blue-600";
        if (grade >= 70) return "text-yellow-600";
        return "text-red-600";
    };

    const getAttendanceColor = (rate) => {
        if (rate >= 90) return "text-green-600";
        if (rate >= 80) return "text-blue-600";
        if (rate >= 70) return "text-yellow-600";
        return "text-red-600";
    };

    // Safe data access helpers
    const getChildName = () => {
        if (!child.user) return "Student";
        return (
            `${child.user.first_name || ""} ${
                child.user.last_name || ""
            }`.trim() || "Student"
        );
    };

    const getChildInitials = () => {
        if (!child.user) return "??";
        const first = child.user.first_name?.[0] || "?";
        const last = child.user.last_name?.[0] || "?";
        return first + last;
    };

    // Get profile image URL or show placeholder
    const getProfileImage = () => {
        if (child.user?.profile_img) {
            return `/storage/${child.user.profile_img}`;
        }
        return null;
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            return new Date(dateString).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
        } catch {
            return "Invalid Date";
        }
    };

    const calculateAge = (birthDate) => {
        if (!birthDate) return "N/A";
        try {
            const today = new Date();
            const birth = new Date(birthDate);
            let age = today.getFullYear() - birth.getFullYear();
            const monthDiff = today.getMonth() - birth.getMonth();
            if (
                monthDiff < 0 ||
                (monthDiff === 0 && today.getDate() < birth.getDate())
            ) {
                age--;
            }
            return age;
        } catch {
            return "N/A";
        }
    };

    // Calculate overall average from subject averages
    const overallAverage =
        subjectAverages && subjectAverages.length > 0
            ? Math.round(
                  subjectAverages.reduce(
                      (sum, subject) => sum + subject.average,
                      0
                  ) / subjectAverages.length
              )
            : 0;

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.children.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Children
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                {getChildName()}
                            </h2>
                            <p className="text-sm text-gray-600">
                                {child.class?.name || "No Class"} • Grade{" "}
                                {child.grade_level || "N/A"}
                            </p>
                        </div>
                    </div>
                    <Badge className={getStatusColor(child.status)}>
                        {child.status
                            ? child.status.charAt(0).toUpperCase() +
                              child.status.slice(1)
                            : "Unknown"}
                    </Badge>
                </div>
            }
        >
            <Head title={`${getChildName()} - Details`} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Student Info */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Student Profile Card */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex flex-col items-center text-center space-y-4">
                                {getProfileImage() ? (
                                    <img
                                        src={getProfileImage()}
                                        alt={getChildName()}
                                        className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                                    />
                                ) : (
                                    <div className="w-24 h-24 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                        {getChildInitials()}
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-xl font-semibold">
                                        {getChildName()}
                                    </h3>
                                    <p className="text-muted-foreground">
                                        {child.class?.name ||
                                            "No Class Assigned"}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Grade {child.grade_level || "N/A"}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Age: {calculateAge(child.birth_date)}{" "}
                                        years
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Quick Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Admission No:
                                </span>
                                <span className="font-medium">
                                    {child.admission_number || "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Enrollment Date:
                                </span>
                                <span className="font-medium">
                                    {formatDate(child.enrollment_date)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Birth Date:
                                </span>
                                <span className="font-medium">
                                    {formatDate(child.birth_date)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Blood Group:
                                </span>
                                <span className="font-medium">
                                    {child.blood_group || "N/A"}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Emergency Contact */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Emergency Contact
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex items-center space-x-2">
                                <Phone className="w-4 h-4 text-muted-foreground" />
                                <span>{child.emergency_contact || "N/A"}</span>
                            </div>
                            {child.health_info && (
                                <div>
                                    <p className="text-muted-foreground mb-1">
                                        Health Info:
                                    </p>
                                    <p className="text-sm">
                                        {child.health_info}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Today's Schedule */}
                    {todaysClasses && todaysClasses.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Today's Classes
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {todaysClasses
                                        .slice(0, 3)
                                        .map((classItem, index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center text-sm p-2 border rounded"
                                            >
                                                <span className="font-medium">
                                                    {classItem.subject}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {classItem.start_time?.substring(
                                                        0,
                                                        5
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    {todaysClasses.length > 3 && (
                                        <div className="text-center text-xs text-muted-foreground pt-2">
                                            +{todaysClasses.length - 3} more
                                            classes
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Column - Tabs */}
                <div className="lg:col-span-2">
                    <Tabs defaultValue="overview" className="space-y-6">
                        <TabsList className="grid w-full grid-cols-5">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="attendance">
                                Attendance
                            </TabsTrigger>
                            <TabsTrigger value="grades">Grades</TabsTrigger>
                            <TabsTrigger value="assignments">
                                Assignments
                            </TabsTrigger>
                            <TabsTrigger value="timetable">
                                Timetable
                            </TabsTrigger>
                        </TabsList>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Academic Summary</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div className="text-center p-4 border rounded-lg">
                                            <div
                                                className={`text-2xl font-bold ${getAttendanceColor(
                                                    attendanceStats?.attendance_rate ||
                                                        0
                                                )}`}
                                            >
                                                {attendanceStats?.attendance_rate ||
                                                    0}
                                                %
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Attendance
                                            </p>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {attendanceStats?.present_days ||
                                                    0}
                                                /
                                                {attendanceStats?.total_days ||
                                                    0}{" "}
                                                days
                                            </div>
                                        </div>
                                        <div className="text-center p-4 border rounded-lg">
                                            <div
                                                className={`text-2xl font-bold ${getGradeColor(
                                                    overallAverage
                                                )}`}
                                            >
                                                {overallAverage}%
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Average Grade
                                            </p>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                {subjectAverages?.length || 0}{" "}
                                                subjects
                                            </div>
                                        </div>
                                        <div className="text-center p-4 border rounded-lg">
                                            <div className="text-2xl font-bold text-orange-600">
                                                {pendingAssignments?.length ||
                                                    0}
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Pending Assignments
                                            </p>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                Due soon
                                            </div>
                                        </div>
                                        <div className="text-center p-4 border rounded-lg">
                                            <div className="text-2xl font-bold text-green-600">
                                                0
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Fee Dues
                                            </p>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                All clear
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Grades */}
                            {recentGrades && recentGrades.length > 0 ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Recent Grades</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {recentGrades
                                                .slice(0, 3)
                                                .map((grade, index) => (
                                                    <div
                                                        key={grade.id || index}
                                                        className="flex items-center justify-between p-3 border rounded-lg"
                                                    >
                                                        <div className="flex items-center space-x-3">
                                                            <div
                                                                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                                    grade.mark >=
                                                                    90
                                                                        ? "bg-green-100 text-green-600"
                                                                        : grade.mark >=
                                                                          80
                                                                        ? "bg-blue-100 text-blue-600"
                                                                        : grade.mark >=
                                                                          70
                                                                        ? "bg-yellow-100 text-yellow-600"
                                                                        : "bg-red-100 text-red-600"
                                                                }`}
                                                            >
                                                                <Award className="h-5 w-5" />
                                                            </div>
                                                            <div>
                                                                <p className="font-medium">
                                                                    {grade
                                                                        .subject
                                                                        ?.name ||
                                                                        grade.name}
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {grade.exam
                                                                        ?.name ||
                                                                        "Assignment"}{" "}
                                                                    •{" "}
                                                                    {grade.date}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div
                                                                className={`font-bold ${getGradeColor(
                                                                    grade.mark
                                                                )}`}
                                                            >
                                                                {grade.mark}%
                                                            </div>
                                                            <Badge
                                                                variant="outline"
                                                                className="mt-1"
                                                            >
                                                                {
                                                                    grade.grade_letter
                                                                }
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Recent Grades</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center py-8 text-muted-foreground">
                                            <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No recent grades available</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Subject Performance */}
                            {subjectAverages && subjectAverages.length > 0 ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>
                                            Subject Performance
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {subjectAverages
                                                .slice(0, 6)
                                                .map((subject) => (
                                                    <div
                                                        key={subject.id}
                                                        className="text-center p-3 border rounded-lg"
                                                    >
                                                        <div className="text-sm font-medium text-muted-foreground mb-1">
                                                            {subject.name}
                                                        </div>
                                                        <div
                                                            className={`text-lg font-bold ${getGradeColor(
                                                                subject.average
                                                            )}`}
                                                        >
                                                            {subject.average}%
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {
                                                                subject.grade_letter
                                                            }
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>
                                            Subject Performance
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center py-8 text-muted-foreground">
                                            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No subject data available</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Attendance Tab */}
                        <TabsContent value="attendance">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Attendance Overview</CardTitle>
                                    <CardDescription>
                                        Recent attendance history for{" "}
                                        {getChildName()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {attendanceStats ? (
                                        <div className="space-y-6">
                                            {/* Attendance Stats */}
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div className="text-center p-4 border rounded-lg">
                                                    <div className="text-2xl font-bold text-green-600">
                                                        {attendanceStats.present_days ||
                                                            0}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Present
                                                    </p>
                                                </div>
                                                <div className="text-center p-4 border rounded-lg">
                                                    <div className="text-2xl font-bold text-red-600">
                                                        {attendanceStats.absent_days ||
                                                            0}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Absent
                                                    </p>
                                                </div>
                                                <div className="text-center p-4 border rounded-lg">
                                                    <div className="text-2xl font-bold text-yellow-600">
                                                        {attendanceStats.late_days ||
                                                            0}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Late
                                                    </p>
                                                </div>
                                                <div className="text-center p-4 border rounded-lg">
                                                    <div
                                                        className={`text-2xl font-bold ${getAttendanceColor(
                                                            attendanceStats.attendance_rate
                                                        )}`}
                                                    >
                                                        {
                                                            attendanceStats.attendance_rate
                                                        }
                                                        %
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Rate
                                                    </p>
                                                </div>
                                            </div>

                                            <Button className="w-full" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.attendance.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Detailed Attendance
                                                    History
                                                </Link>
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <UserCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No attendance data available</p>
                                            <Button className="mt-4" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.attendance.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Attendance
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Grades Tab */}
                        <TabsContent value="grades">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Academic Performance</CardTitle>
                                    <CardDescription>
                                        Grades and performance metrics for{" "}
                                        {getChildName()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {recentGrades && recentGrades.length > 0 ? (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                                                {subjectAverages
                                                    ?.slice(0, 3)
                                                    .map((subject) => (
                                                        <div
                                                            key={subject.id}
                                                            className="text-center p-4 border rounded-lg"
                                                        >
                                                            <div className="text-sm font-medium text-muted-foreground mb-2">
                                                                {subject.name}
                                                            </div>
                                                            <div
                                                                className={`text-2xl font-bold ${getGradeColor(
                                                                    subject.average
                                                                )}`}
                                                            >
                                                                {
                                                                    subject.average
                                                                }
                                                                %
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {
                                                                    subject.grade_letter
                                                                }
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>
                                            <Button className="w-full" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.grades.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Detailed Grades Report
                                                </Link>
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>
                                                No grade records available yet
                                            </p>
                                            <Button className="mt-4" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.grades.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Grades
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Assignments Tab */}
                        <TabsContent value="assignments">
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Assignments & Homework
                                    </CardTitle>
                                    <CardDescription>
                                        Current and completed assignments for{" "}
                                        {getChildName()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {pendingAssignments &&
                                    pendingAssignments.length > 0 ? (
                                        <div className="space-y-4">
                                            <div className="space-y-3">
                                                {pendingAssignments
                                                    .slice(0, 5)
                                                    .map((assignment) => (
                                                        <div
                                                            key={assignment.id}
                                                            className="flex items-center justify-between p-3 border rounded-lg"
                                                        >
                                                            <div className="flex items-center space-x-3">
                                                                <FileText
                                                                    className={`h-8 w-8 ${
                                                                        assignment.is_submitted
                                                                            ? "text-green-600"
                                                                            : "text-orange-600"
                                                                    }`}
                                                                />
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {
                                                                            assignment.title
                                                                        }
                                                                    </p>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {
                                                                            assignment.subject
                                                                        }{" "}
                                                                        • Due:{" "}
                                                                        {
                                                                            assignment.due_date
                                                                        }
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <Badge
                                                                className={
                                                                    assignment.is_submitted
                                                                        ? "bg-green-100 text-green-800"
                                                                        : "bg-orange-100 text-orange-800"
                                                                }
                                                            >
                                                                {assignment.is_submitted
                                                                    ? "Submitted"
                                                                    : "Pending"}
                                                            </Badge>
                                                        </div>
                                                    ))}
                                            </div>
                                            <Button className="w-full" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.assignments.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View All Assignments
                                                </Link>
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No pending assignments</p>
                                            <p className="text-sm mt-2">
                                                All caught up with work!
                                            </p>
                                            <Button className="mt-4" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.assignments.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Assignments
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Timetable Tab */}
                        <TabsContent value="timetable">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Class Schedule</CardTitle>
                                    <CardDescription>
                                        Weekly timetable for {getChildName()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {todaysClasses &&
                                    todaysClasses.length > 0 ? (
                                        <div className="space-y-4">
                                            <div className="space-y-3">
                                                <h4 className="font-semibold">
                                                    Today's Schedule
                                                </h4>
                                                {todaysClasses.map(
                                                    (classItem, index) => (
                                                        <div
                                                            key={index}
                                                            className="flex items-center justify-between p-3 border rounded-lg"
                                                        >
                                                            <div className="flex items-center space-x-3">
                                                                <Clock className="h-5 w-5 text-blue-600" />
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {
                                                                            classItem.subject
                                                                        }
                                                                    </p>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {
                                                                            classItem.teacher
                                                                        }{" "}
                                                                        •{" "}
                                                                        {
                                                                            classItem.room
                                                                        }
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-medium">
                                                                    {classItem.start_time?.substring(
                                                                        0,
                                                                        5
                                                                    )}
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    to{" "}
                                                                    {classItem.end_time?.substring(
                                                                        0,
                                                                        5
                                                                    )}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                            <Button className="w-full" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.timetable.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Full Weekly Timetable
                                                </Link>
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No timetable available</p>
                                            <Button className="mt-4" asChild>
                                                <Link
                                                    href={route(
                                                        "guardian.timetable.student",
                                                        { student: child.id }
                                                    )}
                                                >
                                                    View Timetable
                                                </Link>
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "guardian.attendance.student",
                                            { student: child.id }
                                        )}
                                    >
                                        <UserCheck className="h-5 w-5 mb-1" />
                                        <span>Attendance</span>
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    asChild
                                >
                                    <Link
                                        href={route("guardian.grades.student", {
                                            student: child.id,
                                        })}
                                    >
                                        <Award className="h-5 w-5 mb-1" />
                                        <span>Grades</span>
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "guardian.assignments.student",
                                            { student: child.id }
                                        )}
                                    >
                                        <FileText className="h-5 w-5 mb-1" />
                                        <span>Assignments</span>
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "guardian.timetable.student",
                                            { student: child.id }
                                        )}
                                    >
                                        <Calendar className="h-5 w-5 mb-1" />
                                        <span>Timetable</span>
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </GuardianLayout>
    );
}
