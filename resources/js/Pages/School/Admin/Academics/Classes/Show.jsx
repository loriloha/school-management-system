import { Head, Link } from "@inertiajs/react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    ArrowLeft,
    Building,
    Users,
    BookOpen,
    UserCheck,
    Calendar,
    Hash,
    FileText,
} from "lucide-react";

export default function Show({
    class: classItem,
    teachersByRole,
    subjectsWithTeachers,
}) {
    // In Show.jsx - update the getTeacherName function
    const getTeacherName = (teacher) => {
        if (!teacher) return "N/A";

        // Check if teacher has user relationship
        if (teacher.user) {
            return `${teacher.user.first_name} ${teacher.user.last_name}`;
        }

        // Fallback to direct properties
        const firstName = teacher.first_name;
        const lastName = teacher.last_name;

        if (!firstName && !lastName) return "N/A";

        return `${firstName} ${lastName}`;
    };

    // Helper function to extract teachers from object with numeric keys
    const extractTeachers = (teachersObj) => {
        if (!teachersObj) return [];

        // If it's already an array, return it
        if (Array.isArray(teachersObj)) {
            return teachersObj;
        }

        // If it's an object with numeric keys, convert to array
        if (typeof teachersObj === "object" && teachersObj !== null) {
            return Object.values(teachersObj);
        }

        return [];
    };

    // Get all teacher types
    const homeroomTeachers = extractTeachers(teachersByRole?.homeroom);
    const subjectTeachers = extractTeachers(teachersByRole?.subject_teachers);
    const assistantTeachers = extractTeachers(teachersByRole?.assistants);

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Class Details</h2>
                    <Button variant="outline" asChild>
                        <a href={route("school-admin.academics.index")}>
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Classes
                        </a>
                    </Button>
                </div>
            }
        >
            <Head title={`Class Details - ${classItem.name}`} />
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Class Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Building className="w-5 h-5" />
                            <span>Class Overview</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                    <Hash className="w-4 h-4" />
                                    <span>Class Name</span>
                                </div>
                                <p className="text-lg font-semibold">
                                    {classItem.name}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                    <Hash className="w-4 h-4" />
                                    <span>Section</span>
                                </div>
                                <p className="text-lg font-semibold">
                                    {classItem.section || "No section"}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    <span>Academic Year</span>
                                </div>
                                <Badge variant="secondary" className="text-lg">
                                    {classItem.academic_year}
                                </Badge>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                    <Users className="w-4 h-4" />
                                    <span>Capacity</span>
                                </div>
                                <p className="text-lg font-semibold">
                                    {classItem.students_count || 0} /{" "}
                                    {classItem.capacity}
                                </p>
                            </div>
                        </div>

                        {classItem.description && (
                            <div className="mt-6 space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                    <FileText className="w-4 h-4" />
                                    <span>Description</span>
                                </div>
                                <p className="text-sm">
                                    {classItem.description}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Teachers Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <UserCheck className="w-5 h-5" />
                            <span>Teaching Staff</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Homeroom Teacher */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3">
                                Homeroom Teacher
                            </h3>
                            {homeroomTeachers.length > 0 ? (
                                <div className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg border">
                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                        <UserCheck className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium">
                                            {getTeacherName(
                                                homeroomTeachers[0]
                                            )}
                                        </p>
                                        <Badge
                                            variant="default"
                                            className="mt-1"
                                        >
                                            Homeroom Teacher
                                        </Badge>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-muted-foreground italic">
                                    No homeroom teacher assigned
                                </p>
                            )}
                        </div>

                        {/* Subject Teachers */}
                        {subjectTeachers.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3">
                                    Subject Teachers
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {subjectTeachers.map((teacher, index) => (
                                        <div
                                            key={teacher.id || index}
                                            className="flex items-center space-x-3 p-3 bg-secondary/5 rounded-lg border"
                                        >
                                            <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                                                <UserCheck className="w-4 h-4 text-secondary" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">
                                                    {getTeacherName(teacher)}
                                                </p>
                                                <Badge
                                                    variant="outline"
                                                    className="mt-1 text-xs"
                                                >
                                                    Subject Teacher
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Assistant Teachers */}
                        {assistantTeachers.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3">
                                    Assistant Teachers
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {assistantTeachers.map((teacher, index) => (
                                        <div
                                            key={teacher.id || index}
                                            className="flex items-center space-x-3 p-3 bg-muted/5 rounded-lg border"
                                        >
                                            <div className="w-8 h-8 bg-muted/10 rounded-full flex items-center justify-center">
                                                <UserCheck className="w-4 h-4 text-muted-foreground" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">
                                                    {getTeacherName(teacher)}
                                                </p>
                                                <Badge
                                                    variant="outline"
                                                    className="mt-1 text-xs"
                                                >
                                                    Assistant Teacher
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Subjects Section */}
                {subjectsWithTeachers && subjectsWithTeachers.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <BookOpen className="w-5 h-5" />
                                <span>Subjects</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Subject Name</TableHead>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Teacher</TableHead>
                                        <TableHead>Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {subjectsWithTeachers.map((subject) => (
                                        <TableRow key={subject.id}>
                                            <TableCell className="font-medium">
                                                {subject.name}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {subject.code || "N/A"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {subject.teacher
                                                    ? `${subject.teacher.first_name} ${subject.teacher.last_name}`
                                                    : "No teacher assigned"}
                                            </TableCell>
                                            <TableCell className="max-w-xs truncate">
                                                {subject.description ||
                                                    "No description"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end space-x-2">
                    <Button variant="outline" asChild>
                        <Link
                            href={route(
                                "school-admin.classes.edit",
                                classItem.id
                            )}
                        >
                            Edit Class
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={route("school-admin.academics.index")}>
                            Back to Classes
                        </Link>
                    </Button>
                </div>
            </div>
        </SchoolAdminLayout>
    );
}
