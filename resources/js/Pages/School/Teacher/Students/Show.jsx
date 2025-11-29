import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    User,
    Mail,
    Phone,
    Calendar,
    MapPin,
    ArrowLeft,
    BarChart3,
    ClipboardList,
    GraduationCap,
    AlertTriangle,
} from "lucide-react";

export default function StudentShow({ student }) {
    const calculateAge = (birthDate) => {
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
    };

    const getAttendancePercentage = () => {
        if (student.attendance_stats.total === 0) return 0;
        return Math.round(
            (student.attendance_stats.present /
                student.attendance_stats.total) *
                100
        );
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.students.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Students
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                {student.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Student Profile and Information
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.students.performance",
                                    student.id
                                )}
                            >
                                <BarChart3 className="w-4 h-4 mr-2" />
                                Performance
                            </Link>
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Student - ${student.name}`} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Student Information */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Full Name
                                    </label>
                                    <p className="text-foreground font-medium">
                                        {student.name}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Admission Number
                                    </label>
                                    <p className="text-foreground font-mono font-medium">
                                        {student.admission_number}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Email
                                    </label>
                                    <div className="flex items-center space-x-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-foreground">
                                            {student.email}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Phone
                                    </label>
                                    <div className="flex items-center space-x-2">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-foreground">
                                            {student.phone || "Not provided"}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Birth Date
                                    </label>
                                    <div className="flex items-center space-x-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-foreground">
                                            {new Date(
                                                student.birth_date
                                            ).toLocaleDateString()}
                                            ({calculateAge(student.birth_date)}{" "}
                                            years old)
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Grade Level
                                    </label>
                                    <Badge variant="outline">
                                        Grade {student.grade_level}
                                    </Badge>
                                </div>
                            </div>

                            {student.emergency_contact && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Emergency Contact
                                    </label>
                                    <p className="text-foreground">
                                        {student.emergency_contact}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Academic Information */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="w-5 h-5" />
                                Academic Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Class
                                    </label>
                                    <p className="text-foreground font-medium">
                                        {student.class}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Status
                                    </label>
                                    <Badge variant="default">Active</Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Sidebar Information */}
                <div className="space-y-6">
                    {/* Attendance Summary */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ClipboardList className="w-5 h-5" />
                                Attendance Summary (Last 30 Days)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-foreground mb-2">
                                    {getAttendancePercentage()}%
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Attendance Rate
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-center">
                                <div>
                                    <div className="text-xl font-bold text-green-600">
                                        {student.attendance_stats.present}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Present
                                    </p>
                                </div>
                                <div>
                                    <div className="text-xl font-bold text-red-600">
                                        {student.attendance_stats.absent}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Absent
                                    </p>
                                </div>
                                <div>
                                    <div className="text-xl font-bold text-yellow-600">
                                        {student.attendance_stats.late}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Late
                                    </p>
                                </div>
                                <div>
                                    <div className="text-xl font-bold text-foreground">
                                        {student.attendance_stats.total}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Total
                                    </p>
                                </div>
                            </div>

                            {getAttendancePercentage() < 80 && (
                                <div className="flex items-center space-x-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                    <p className="text-sm text-yellow-700">
                                        Low attendance rate. Consider following
                                        up.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="w-5 h-5" />
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route(
                                        "teacher.students.performance",
                                        student.id
                                    )}
                                >
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    View Performance
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Mail className="w-4 h-4 mr-2" />
                                Send Message
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <ClipboardList className="w-4 h-4 mr-2" />
                                Attendance History
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Recent Attendance */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                Recent Attendance
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {student.recent_attendance &&
                            student.recent_attendance.length > 0 ? (
                                student.recent_attendance
                                    .slice(0, 5)
                                    .map((attendance, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between p-2 border border-border rounded"
                                        >
                                            <span className="text-sm text-foreground">
                                                {new Date(
                                                    attendance.date
                                                ).toLocaleDateString()}
                                            </span>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    attendance.status ===
                                                    "present"
                                                        ? "bg-green-100 text-green-800 border-green-200"
                                                        : attendance.status ===
                                                          "absent"
                                                        ? "bg-red-100 text-red-800 border-red-200"
                                                        : "bg-yellow-100 text-yellow-800 border-yellow-200"
                                                }
                                            >
                                                {attendance.status
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    attendance.status.slice(1)}
                                            </Badge>
                                        </div>
                                    ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">
                                    No recent attendance records
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TeacherLayout>
    );
}
