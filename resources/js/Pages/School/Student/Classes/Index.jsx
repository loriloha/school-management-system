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
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/UI/avatar";
import { BookOpen, Users, Calendar, User } from "lucide-react";

export default function ClassesIndex({ class: classData, classmates }) {
    const getInitials = (name) => {
        if (!name) return "T";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
    };

    // Safe role formatting function
    const formatRole = (role) => {
        if (!role) return "Teacher";
        return role.replace(/_/g, " ");
    };

    // Safe data checks
    const safeClassData = classData || {};
    const safeSubjects = safeClassData.subjects || [];
    const safeTeachers = safeClassData.teachers || [];
    const safeClassmates = classmates || [];

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    My Classes
                </h2>
            }
        >
            <Head title="My Classes" />

            <div className="space-y-6">
                {/* Class Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            Class Information
                        </CardTitle>
                        <CardDescription>
                            Details about your current class and subjects
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <h3 className="text-lg font-semibold">
                                    {safeClassData.name || "No Class Assigned"}
                                </h3>
                                {safeClassData.section && (
                                    <p className="text-sm text-muted-foreground">
                                        Section: {safeClassData.section}
                                    </p>
                                )}
                                <p className="text-sm">
                                    Capacity: {safeClassData.capacity || 0}{" "}
                                    students
                                </p>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium">Subjects</h4>
                                <div className="flex flex-wrap gap-2">
                                    {safeSubjects.length > 0 ? (
                                        safeSubjects.map((subject) => (
                                            <Badge
                                                key={subject.id}
                                                variant="secondary"
                                            >
                                                {subject.name ||
                                                    "Unnamed Subject"}
                                            </Badge>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            No subjects assigned
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-medium">Class Teachers</h4>
                                <div className="space-y-2">
                                    {safeTeachers.length > 0 ? (
                                        safeTeachers.map((teacher) => (
                                            <div
                                                key={teacher.id}
                                                className="flex items-center space-x-2"
                                            >
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage
                                                        src={
                                                            teacher.user
                                                                ?.profile_img
                                                                ? `/storage/${teacher.user.profile_img}`
                                                                : undefined
                                                        }
                                                        alt={
                                                            teacher.user
                                                                ?.name ||
                                                            "Teacher"
                                                        }
                                                    />
                                                    <AvatarFallback className="text-xs">
                                                        {getInitials(
                                                            teacher.user
                                                                ?.name ||
                                                                "Teacher"
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="text-sm">
                                                    {teacher.user?.first_name ||
                                                        ""}{" "}
                                                    {teacher.user?.last_name ||
                                                        ""}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs"
                                                >
                                                    {formatRole(teacher.role)}
                                                </Badge>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">
                                            No teachers assigned
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Classmates */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Classmates
                        </CardTitle>
                        <CardDescription>
                            Students in your class ({safeClassmates.length}{" "}
                            total)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {safeClassmates.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {safeClassmates.map((classmate) => (
                                    <div
                                        key={classmate.id}
                                        className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        <Avatar className="h-10 w-10">
                                            <AvatarFallback className="bg-[#1D437F] text-white text-sm">
                                                {getInitials(
                                                    classmate.name || "Student"
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">
                                                {classmate.name ||
                                                    "Unknown Student"}
                                            </p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {classmate.admission_number ||
                                                    "No ID"}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No classmates found</p>
                                <p className="text-sm mt-2">
                                    You might be the only student in this class
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link href={route("student.timetable.index")}>
                                    <Calendar className="h-5 w-5" />
                                    View Timetable
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link href={route("student.assignments.index")}>
                                    <BookOpen className="h-5 w-5" />
                                    View Assignments
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link href={route("student.attendance.index")}>
                                    <User className="h-5 w-5" />
                                    View Attendance
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
