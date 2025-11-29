import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link, router } from "@inertiajs/react";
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
    Search,
    Eye,
    BarChart3,
    Mail,
    Phone,
    GraduationCap,
} from "lucide-react";
import { useState } from "react";

export default function StudentsIndex({ students, filters }) {
    const [searchTerm, setSearchTerm] = useState(filters.search || "");

    const handleSearch = (e) => {
        if (e.key === "Enter") {
            router.get(route("teacher.students.index"), { search: searchTerm });
        }
    };

    const clearSearch = () => {
        setSearchTerm("");
        router.get(route("teacher.students.index"));
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800 border-green-200";
            case "inactive":
                return "bg-red-100 text-red-800 border-red-200";
            case "graduated":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "transferred":
                return "bg-orange-100 text-orange-800 border-orange-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Students
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage and view all students in your classes
                        </p>
                    </div>
                    <Badge variant="outline">{students.total} Students</Badge>
                </div>
            }
        >
            <Head title="Students" />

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
                                    {students.total}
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
                                    Active
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {students.data?.filter(
                                        (s) => s.status === "active"
                                    ).length || 0}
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
                                    Classes
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {new Set(
                                        students.data?.map((s) => s.class?.id)
                                    ).size || 0}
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
                                    This Month
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {students.data?.filter(
                                        (s) =>
                                            new Date(
                                                s.created_at
                                            ).getMonth() ===
                                            new Date().getMonth()
                                    ).length || 0}
                                </p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-orange-500" />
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
                                placeholder="Search students by name, email, or admission number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={handleSearch}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex space-x-2">
                            <Button
                                variant="outline"
                                onClick={clearSearch}
                                disabled={!searchTerm}
                            >
                                Clear
                            </Button>
                            <Button
                                onClick={() => handleSearch({ key: "Enter" })}
                            >
                                Search
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Students Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Student Directory
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Admission Number</TableHead>
                                <TableHead>Class</TableHead>
                                <TableHead>Grade Level</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {students.data?.map((student) => (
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
                                                    {student.user?.first_name}{" "}
                                                    {student.user?.last_name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {student.user?.email}
                                                </p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono text-sm">
                                        {student.admission_number}
                                    </TableCell>
                                    <TableCell>
                                        {student.class ? (
                                            <Badge variant="outline">
                                                {student.class.name}{" "}
                                                {student.class.section}
                                            </Badge>
                                        ) : (
                                            <span className="text-sm text-muted-foreground">
                                                Not assigned
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">
                                            Grade {student.grade_level}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={getStatusColor(
                                                student.status
                                            )}
                                        >
                                            {student.status
                                                .charAt(0)
                                                .toUpperCase() +
                                                student.status.slice(1)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center space-x-2 text-sm">
                                            <Mail className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-muted-foreground">
                                                {student.user?.email}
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

                    {(!students.data || students.data.length === 0) && (
                        <div className="text-center py-12">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                {searchTerm
                                    ? "No students found"
                                    : "No students available"}
                            </h3>
                            <p className="text-muted-foreground">
                                {searchTerm
                                    ? "Try adjusting your search terms"
                                    : "Students will appear here once they are assigned to your classes"}
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    {students.links && students.links.length > 3 && (
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                                Showing {students.from} to {students.to} of{" "}
                                {students.total} students
                            </div>
                            <div className="flex gap-1">
                                {students.links.map((link, index) => (
                                    <Button
                                        key={index}
                                        variant={
                                            link.active ? "default" : "outline"
                                        }
                                        size="sm"
                                        asChild
                                        disabled={!link.url}
                                    >
                                        <Link
                                            href={link.url || "#"}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </TeacherLayout>
    );
}
