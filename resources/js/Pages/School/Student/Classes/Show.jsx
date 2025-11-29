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
import { BookOpen, Users, Calendar, ArrowLeft } from "lucide-react";

export default function ClassesShow({ class: classData }) {
    const getInitials = (name) => {
        if (!name) return "T";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
    };

    return (
        <StudentLayout
            header={
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route("student.classes.index")}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Classes
                        </Link>
                    </Button>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            {classData.name} Details
                        </h2>
                        {classData.section && (
                            <p className="text-sm text-gray-600">
                                Section: {classData.section}
                            </p>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`${classData.name} - Class Details`} />

            <div className="space-y-6">
                {/* Class Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            Class Overview
                        </CardTitle>
                        <CardDescription>
                            Detailed information about your class
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-sm text-gray-500">
                                        Class Name
                                    </h4>
                                    <p className="text-lg">{classData.name}</p>
                                </div>
                                {classData.section && (
                                    <div>
                                        <h4 className="font-medium text-sm text-gray-500">
                                            Section
                                        </h4>
                                        <p className="text-lg">
                                            {classData.section}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <h4 className="font-medium text-sm text-gray-500">
                                        Capacity
                                    </h4>
                                    <p className="text-lg">
                                        {classData.capacity} students
                                    </p>
                                </div>
                                {classData.description && (
                                    <div>
                                        <h4 className="font-medium text-sm text-gray-500">
                                            Description
                                        </h4>
                                        <p className="text-lg">
                                            {classData.description}
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-sm text-gray-500">
                                        Academic Year
                                    </h4>
                                    <p className="text-lg">
                                        {classData.academic_year ||
                                            "Current Year"}
                                    </p>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-gray-500">
                                        Total Subjects
                                    </h4>
                                    <p className="text-lg">
                                        {classData.subjects.length} subjects
                                    </p>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-gray-500">
                                        Total Teachers
                                    </h4>
                                    <p className="text-lg">
                                        {classData.teachers.length} teachers
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Subjects */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            Subjects
                        </CardTitle>
                        <CardDescription>
                            Subjects taught in this class
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {classData.subjects.map((subject) => (
                                <Card key={subject.id} className="bg-gray-50">
                                    <CardContent className="p-4">
                                        <h4 className="font-semibold mb-2">
                                            {subject.name}
                                        </h4>
                                        {subject.code && (
                                            <p className="text-sm text-gray-600 mb-2">
                                                Code: {subject.code}
                                            </p>
                                        )}
                                        {subject.description && (
                                            <p className="text-sm text-gray-600">
                                                {subject.description}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Teachers */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Teachers
                        </CardTitle>
                        <CardDescription>
                            Teachers assigned to this class
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {classData.teachers.map((teacher) => (
                                <div
                                    key={teacher.id}
                                    className="flex items-center justify-between p-4 border rounded-lg"
                                >
                                    <div className="flex items-center space-x-4">
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage
                                                src={
                                                    teacher.user.profile_img
                                                        ? `/storage/${teacher.user.profile_img}`
                                                        : undefined
                                                }
                                                alt={teacher.user.name}
                                            />
                                            <AvatarFallback className="bg-[#1D437F] text-white">
                                                {getInitials(teacher.user.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h4 className="font-semibold">
                                                {teacher.user.first_name}{" "}
                                                {teacher.user.last_name}
                                            </h4>
                                            <p className="text-sm text-gray-600">
                                                {teacher.user.email}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant="outline">
                                        {teacher.role.replace("_", " ")}
                                    </Badge>
                                </div>
                            ))}
                        </div>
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
                                    <span>View Timetable</span>
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link href={route("student.assignments.index")}>
                                    <BookOpen className="h-5 w-5" />
                                    <span>View Assignments</span>
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="h-16 flex-col gap-2"
                                asChild
                            >
                                <Link href={route("student.attendance.index")}>
                                    <Users className="h-5 w-5" />
                                    <span>View Attendance</span>
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
