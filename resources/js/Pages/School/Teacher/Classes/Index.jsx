import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    BookOpen,
    Users,
    Eye,
    Calendar,
    ClipboardList,
    GraduationCap,
} from "lucide-react";

export default function ClassesIndex({ classes }) {
    const getClassColor = (index) => {
        const colors = [
            "bg-blue-100 text-blue-600",
            "bg-green-100 text-green-600",
            "bg-purple-100 text-purple-600",
            "bg-orange-100 text-orange-600",
            "bg-pink-100 text-pink-600",
            "bg-indigo-100 text-indigo-600",
        ];
        return colors[index % colors.length];
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            My Classes
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage your assigned classes and view student
                            information
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="My Classes" />

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Classes
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {classes.length}
                                </p>
                            </div>
                            <BookOpen className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Students
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {classes.reduce(
                                        (total, cls) =>
                                            total + (cls.students_count || 0),
                                        0
                                    )}
                                </p>
                            </div>
                            <Users className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Average Capacity
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {classes.length > 0
                                        ? Math.round(
                                              classes.reduce(
                                                  (total, cls) =>
                                                      total +
                                                      (cls.students_count || 0),
                                                  0
                                              ) / classes.length
                                          )
                                        : 0}
                                </p>
                            </div>
                            <GraduationCap className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Active Year
                                </p>
                                <p className="text-lg font-bold text-foreground truncate">
                                    {classes[0]?.academic_year || "N/A"}
                                </p>
                            </div>
                            <Calendar className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Classes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.map((classItem, index) => (
                    <Card
                        key={classItem.id}
                        className="bg-card border-border hover:shadow-md transition-shadow"
                    >
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div
                                        className={`w-12 h-12 rounded-full flex items-center justify-center ${getClassColor(
                                            index
                                        )}`}
                                    >
                                        <BookOpen className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg font-semibold text-foreground">
                                            {classItem.name}
                                        </CardTitle>
                                        <p className="text-sm text-muted-foreground">
                                            {classItem.academic_year}
                                        </p>
                                    </div>
                                </div>
                                <Badge variant="outline" className="capitalize">
                                    {classItem.section || "No Section"}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Students Count */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center space-x-2">
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                    <span>Students</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <span className="font-medium">
                                        {classItem.students_count || 0}
                                    </span>
                                    <span className="text-muted-foreground">
                                        /
                                    </span>
                                    <span className="text-muted-foreground">
                                        {classItem.capacity}
                                    </span>
                                </div>
                            </div>

                            {/* Capacity Progress Bar */}
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className={`h-2 rounded-full ${
                                        (classItem.students_count || 0) /
                                            classItem.capacity >
                                        0.9
                                            ? "bg-red-500"
                                            : (classItem.students_count || 0) /
                                                  classItem.capacity >
                                              0.7
                                            ? "bg-yellow-500"
                                            : "bg-green-500"
                                    }`}
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            ((classItem.students_count || 0) /
                                                classItem.capacity) *
                                                100
                                        )}%`,
                                    }}
                                ></div>
                            </div>

                            {/* Teachers List */}
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-foreground">
                                    Teaching Team
                                </p>
                                <div className="space-y-1">
                                    {classItem.teachers
                                        ?.slice(0, 3)
                                        .map((teacher, teacherIndex) => (
                                            <div
                                                key={teacherIndex}
                                                className="flex items-center justify-between text-xs"
                                            >
                                                <span className="text-muted-foreground truncate">
                                                    {teacher.name}
                                                </span>
                                                <Badge
                                                    variant={
                                                        teacher.role ===
                                                        "homeroom"
                                                            ? "default"
                                                            : teacher.role ===
                                                              "assistant"
                                                            ? "secondary"
                                                            : "outline"
                                                    }
                                                    className="text-xs capitalize"
                                                >
                                                    {teacher.role.replace(
                                                        "_",
                                                        " "
                                                    )}
                                                </Badge>
                                            </div>
                                        ))}
                                    {classItem.teachers?.length > 3 && (
                                        <div className="text-xs text-muted-foreground text-center">
                                            +{classItem.teachers.length - 3}{" "}
                                            more teachers
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-2 pt-2">
                                <Button
                                    variant="default"
                                    size="sm"
                                    asChild
                                    className="flex-1"
                                >
                                    <Link
                                        href={route(
                                            "teacher.classes.show",
                                            classItem.id
                                        )}
                                    >
                                        <Eye className="h-4 w-4 mr-2" />
                                        Details
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="flex-1"
                                >
                                    <Link
                                        href={route(
                                            "teacher.classes.students",
                                            classItem.id
                                        )}
                                    >
                                        <Users className="h-4 w-4 mr-2" />
                                        Students
                                    </Link>
                                </Button>
                            </div>
                            <div className="flex space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="flex-1"
                                >
                                    <Link
                                        href={route(
                                            "teacher.classes.attendance",
                                            classItem.id
                                        )}
                                    >
                                        <ClipboardList className="h-4 w-4 mr-2" />
                                        Attendance
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {classes.length === 0 && (
                <Card className="bg-card border-border">
                    <CardContent className="text-center py-16">
                        <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-xl font-medium text-foreground mb-2">
                            No Classes Assigned
                        </h3>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            You haven't been assigned to any classes yet. Please
                            contact your school administrator to get assigned to
                            classes.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <Button asChild>
                                <Link href={route("teacher.dashboard")}>
                                    Back to Dashboard
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </TeacherLayout>
    );
}
