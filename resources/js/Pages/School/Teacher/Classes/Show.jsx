import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    BookOpen,
    Users,
    Calendar,
    User,
    GraduationCap,
    Clock,
    MapPin,
    FileText,
    ArrowLeft,
    ClipboardList,
} from "lucide-react";

export default function ClassShow({ class: classData }) {
    const getTeacherRoleColor = (role) => {
        switch (role) {
            case "homeroom":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "assistant":
                return "bg-green-100 text-green-800 border-green-200";
            case "subject_teacher":
                return "bg-purple-100 text-purple-800 border-purple-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.classes.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Classes
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                {classData.name}{" "}
                                {classData.section && `- ${classData.section}`}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Class Details and Information
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.classes.students",
                                    classData.id
                                )}
                            >
                                <Users className="w-4 h-4 mr-2" />
                                View Students
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.classes.attendance",
                                    classData.id
                                )}
                            >
                                <ClipboardList className="w-4 h-4 mr-2" />
                                Attendance
                            </Link>
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`${classData.name} - Class Details`} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Class Information */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Information Card */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Class Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Class Name
                                    </label>
                                    <p className="text-foreground font-medium">
                                        {classData.name}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Section
                                    </label>
                                    <p className="text-foreground font-medium">
                                        {classData.section || "No Section"}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Academic Year
                                    </label>
                                    <p className="text-foreground font-medium">
                                        {classData.academic_year}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Capacity
                                    </label>
                                    <p className="text-foreground font-medium">
                                        {classData.students?.length || 0} /{" "}
                                        {classData.capacity} students
                                    </p>
                                </div>
                            </div>

                            {classData.description && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Description
                                    </label>
                                    <p className="text-foreground">
                                        {classData.description}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Students Card */}
                    <Card className="bg-card border-border">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                Students ({classData.students?.length || 0})
                            </CardTitle>
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={route(
                                        "teacher.classes.students",
                                        classData.id
                                    )}
                                >
                                    View All
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {classData.students &&
                            classData.students.length > 0 ? (
                                <div className="space-y-3">
                                    {classData.students
                                        .slice(0, 5)
                                        .map((student) => (
                                            <div
                                                key={student.id}
                                                className="flex items-center justify-between p-3 border border-border rounded-lg"
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                                        <User className="h-5 w-5 text-foreground" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-foreground">
                                                            {student.name}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {
                                                                student.admission_number
                                                            }{" "}
                                                            • Grade{" "}
                                                            {
                                                                student.grade_level
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                                <Badge variant="outline">
                                                    Active
                                                </Badge>
                                            </div>
                                        ))}
                                    {classData.students.length > 5 && (
                                        <div className="text-center text-sm text-muted-foreground">
                                            +{classData.students.length - 5}{" "}
                                            more students
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>No students enrolled in this class</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Sidebar Information */}
                <div className="space-y-6">
                    {/* Teaching Team Card */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="w-5 h-5" />
                                Teaching Team
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {classData.teachers &&
                            classData.teachers.length > 0 ? (
                                classData.teachers.map((teacher, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-2 rounded-lg border border-border"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                                                <User className="h-4 w-4 text-foreground" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {teacher.name}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className={`text-xs capitalize ${getTeacherRoleColor(
                                                teacher.role
                                            )}`}
                                        >
                                            {teacher.role.replace("_", " ")}
                                        </Badge>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">
                                    No teachers assigned
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Subjects Card */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                Subjects
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {classData.subjects &&
                            classData.subjects.length > 0 ? (
                                classData.subjects.map((subject, index) => (
                                    <div
                                        key={subject.id}
                                        className="flex items-center justify-between p-2 rounded-lg border border-border"
                                    >
                                        <span className="text-sm font-medium text-foreground">
                                            {subject.name}
                                        </span>
                                        {subject.code && (
                                            <Badge
                                                variant="secondary"
                                                className="text-xs"
                                            >
                                                {subject.code}
                                            </Badge>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">
                                    No subjects assigned
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quick Actions Card */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="w-5 h-5" />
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
                                        "teacher.classes.students",
                                        classData.id
                                    )}
                                >
                                    <Users className="w-4 h-4 mr-2" />
                                    Manage Students
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route(
                                        "teacher.classes.attendance",
                                        classData.id
                                    )}
                                >
                                    <ClipboardList className="w-4 h-4 mr-2" />
                                    Take Attendance
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route("teacher.assignments.create")}
                                >
                                    <FileText className="w-4 h-4 mr-2" />
                                    Create Assignment
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Class Statistics */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                Statistics
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Total Students
                                </span>
                                <span className="font-medium">
                                    {classData.students?.length || 0}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Class Capacity
                                </span>
                                <span className="font-medium">
                                    {classData.capacity}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Available Seats
                                </span>
                                <span className="font-medium">
                                    {classData.capacity -
                                        (classData.students?.length || 0)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Teaching Staff
                                </span>
                                <span className="font-medium">
                                    {classData.teachers?.length || 0}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TeacherLayout>
    );
}
