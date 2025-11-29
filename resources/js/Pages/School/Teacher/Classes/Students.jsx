import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    Users,
    User,
    ArrowLeft,
    Eye,
    BarChart3,
    Search,
    Mail,
    Phone,
    Calendar,
} from "lucide-react";
import { useState } from "react";

export default function ClassStudents({ class: classData, students }) {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredStudents = students.filter(
        (student) =>
            student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.admission_number
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
    );

    const getAttendanceColor = (status) => {
        switch (status) {
            case "present":
                return "bg-green-100 text-green-800 border-green-200";
            case "absent":
                return "bg-red-100 text-red-800 border-red-200";
            case "late":
                return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "excused":
                return "bg-blue-100 text-blue-800 border-blue-200";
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
                            <Link
                                href={route(
                                    "teacher.classes.show",
                                    classData.id
                                )}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Class
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Students - {classData.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Manage and view student information for this
                                class
                            </p>
                        </div>
                    </div>
                    <Badge variant="outline">{students.length} Students</Badge>
                </div>
            }
        >
            <Head title={`Students - ${classData.name}`} />

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Students
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {students.length}
                                </p>
                            </div>
                            <Users className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Present Today
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {
                                        students.filter(
                                            (s) =>
                                                s.attendance_today === "present"
                                        ).length
                                    }
                                </p>
                            </div>
                            <User className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Absent Today
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {
                                        students.filter(
                                            (s) =>
                                                s.attendance_today === "absent"
                                        ).length
                                    }
                                </p>
                            </div>
                            <Calendar className="h-8 w-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Class Capacity
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {students.length} / {classData.capacity}
                                </p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Filters */}
            <Card className="mb-6">
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <div className="flex-1 relative w-full">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <Input
                                placeholder="Search students by name or admission number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setSearchTerm("")}
                            disabled={!searchTerm}
                        >
                            Clear
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Students Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Student List
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Admission Number</TableHead>
                                <TableHead>Grade Level</TableHead>
                                <TableHead>Today's Attendance</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudents.map((student) => (
                                <TableRow
                                    key={student.id}
                                    className="hover:bg-muted/50"
                                >
                                    <TableCell>
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                                <User className="h-5 w-5 text-foreground" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">
                                                    {student.name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    ID: {student.id}
                                                </p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono text-sm">
                                        {student.admission_number}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">
                                            Grade {student.grade_level}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={getAttendanceColor(
                                                student.attendance_today
                                            )}
                                        >
                                            {student.attendance_today
                                                ? student.attendance_today
                                                      .charAt(0)
                                                      .toUpperCase() +
                                                  student.attendance_today.slice(
                                                      1
                                                  )
                                                : "Not Marked"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center space-x-2 text-sm">
                                            <Mail className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-muted-foreground">
                                                {student.email}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "teacher.students.show",
                                                        student.id
                                                    )}
                                                >
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    View
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "teacher.students.performance",
                                                        student.id
                                                    )}
                                                >
                                                    <BarChart3 className="h-4 w-4 mr-2" />
                                                    Performance
                                                </Link>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {filteredStudents.length === 0 && (
                        <div className="text-center py-12">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                {searchTerm
                                    ? "No students found"
                                    : "No students in this class"}
                            </h3>
                            <p className="text-muted-foreground">
                                {searchTerm
                                    ? "Try adjusting your search terms"
                                    : "Students will appear here once they are enrolled in this class"}
                            </p>
                        </div>
                    )}

                    {/* Student Summary */}
                    {filteredStudents.length > 0 && (
                        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            students.filter(
                                                (s) =>
                                                    s.attendance_today ===
                                                    "present"
                                            ).length
                                        }
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Present
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            students.filter(
                                                (s) =>
                                                    s.attendance_today ===
                                                    "absent"
                                            ).length
                                        }
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Absent
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            students.filter(
                                                (s) =>
                                                    s.attendance_today ===
                                                    "late"
                                            ).length
                                        }
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Late
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            students.filter(
                                                (s) =>
                                                    !s.attendance_today ||
                                                    s.attendance_today ===
                                                        "not_marked"
                                            ).length
                                        }
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Not Marked
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </TeacherLayout>
    );
}
