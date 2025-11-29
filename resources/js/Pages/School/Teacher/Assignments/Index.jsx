import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link, usePage } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    FileText,
    Plus,
    Eye,
    Users,
    Calendar,
    Edit,
    Trash2,
    BarChart3,
    Clock,
    CheckCircle,
    AlertCircle,
} from "lucide-react";

export default function AssignmentsIndex({ assignments }) {
    const { auth } = usePage().props;

    const getStatusColor = (dueDate, status) => {
        const now = new Date();
        const due = new Date(dueDate);

        if (status === "draft")
            return "bg-gray-100 text-gray-800 border-gray-200";
        if (status === "closed")
            return "bg-blue-100 text-blue-800 border-blue-200";
        if (status === "published" && due < now)
            return "bg-red-100 text-red-800 border-red-200";
        if (status === "published")
            return "bg-green-100 text-green-800 border-green-200";
        return "bg-gray-100 text-gray-800 border-gray-200";
    };

    const getStatusText = (dueDate, status) => {
        const now = new Date();
        const due = new Date(dueDate);

        if (status === "draft") return "Draft";
        if (status === "closed") return "Closed";
        if (status === "published" && due < now) return "Overdue";
        if (status === "published") return "Active";
        return status;
    };

    const getStatusIcon = (dueDate, status) => {
        const now = new Date();
        const due = new Date(dueDate);

        if (status === "draft") return <Clock className="h-3 w-3" />;
        if (status === "closed") return <CheckCircle className="h-3 w-3" />;
        if (status === "published" && due < now)
            return <AlertCircle className="h-3 w-3" />;
        return <CheckCircle className="h-3 w-3" />;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const isOverdue = (dueDate) => {
        return new Date(dueDate) < new Date();
    };

    const getSubmissionStats = (assignment) => {
        const totalStudents =
            assignment.class?.students_count || assignment.total_students || 0;
        const submissionsCount = assignment.submissions_count || 0;
        const gradedCount = assignment.graded_count || 0;
        const pendingGrading = submissionsCount - gradedCount;

        return {
            totalStudents,
            submissionsCount,
            gradedCount,
            pendingGrading,
        };
    };

    const handleDelete = (assignment) => {
        if (
            confirm(
                `Are you sure you want to delete "${assignment.title}"? This action cannot be undone.`
            )
        ) {
            router.delete(route("teacher.assignments.destroy", assignment.id));
        }
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Assignments
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Create and manage assignments for your classes
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route("teacher.assignments.create")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create Assignment
                        </Link>
                    </Button>
                </div>
            }
        >
            <Head title="Assignments" />

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Assignments
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {assignments.total}
                                </p>
                            </div>
                            <FileText className="h-8 w-8 text-blue-500" />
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
                                    {assignments.data?.filter(
                                        (a) =>
                                            a.status === "published" &&
                                            !isOverdue(a.due_date)
                                    ).length || 0}
                                </p>
                            </div>
                            <Calendar className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Need Grading
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {assignments.data?.reduce(
                                        (total, assignment) => {
                                            const stats =
                                                getSubmissionStats(assignment);
                                            return (
                                                total +
                                                (stats.pendingGrading > 0
                                                    ? 1
                                                    : 0)
                                            );
                                        },
                                        0
                                    )}
                                </p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Overdue
                                </p>
                                <p className="text-2xl font-bold text-foreground">
                                    {assignments.data?.filter(
                                        (a) =>
                                            isOverdue(a.due_date) &&
                                            a.status === "published"
                                    ).length || 0}
                                </p>
                            </div>
                            <AlertCircle className="h-8 w-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Assignments Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        My Assignments
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Assignment</TableHead>
                                <TableHead>Class & Subject</TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead>Submissions</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assignments.data?.map((assignment) => {
                                const stats = getSubmissionStats(assignment);
                                const isAssignmentOverdue = isOverdue(
                                    assignment.due_date
                                );

                                return (
                                    <TableRow
                                        key={assignment.id}
                                        className="hover:bg-muted/50"
                                    >
                                        <TableCell>
                                            <div className="flex items-center space-x-3">
                                                <div
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                        assignment.status ===
                                                        "draft"
                                                            ? "bg-gray-100"
                                                            : isAssignmentOverdue
                                                            ? "bg-red-100"
                                                            : "bg-blue-100"
                                                    }`}
                                                >
                                                    <FileText
                                                        className={`h-5 w-5 ${
                                                            assignment.status ===
                                                            "draft"
                                                                ? "text-gray-600"
                                                                : isAssignmentOverdue
                                                                ? "text-red-600"
                                                                : "text-blue-600"
                                                        }`}
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-medium text-foreground truncate">
                                                        {assignment.title}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground truncate">
                                                        {assignment.description ||
                                                            "No description"}
                                                    </p>
                                                    <div className="flex items-center mt-1">
                                                        <Badge
                                                            variant="secondary"
                                                            className="text-xs"
                                                        >
                                                            {
                                                                assignment.total_marks
                                                            }{" "}
                                                            marks
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <Badge
                                                    variant="outline"
                                                    className="w-full justify-center"
                                                >
                                                    {assignment.class?.name}
                                                    {assignment.class
                                                        ?.section &&
                                                        ` - ${assignment.class.section}`}
                                                </Badge>
                                                {assignment.subject && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="w-full justify-center text-xs"
                                                    >
                                                        {
                                                            assignment.subject
                                                                .name
                                                        }
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Calendar
                                                    className={`h-4 w-4 ${
                                                        isAssignmentOverdue
                                                            ? "text-red-500"
                                                            : "text-muted-foreground"
                                                    }`}
                                                />
                                                <div>
                                                    <span
                                                        className={
                                                            isAssignmentOverdue
                                                                ? "text-red-600 font-medium"
                                                                : ""
                                                        }
                                                    >
                                                        {formatDate(
                                                            assignment.due_date
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <Users className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-sm">
                                                        {stats.submissionsCount}{" "}
                                                        / {stats.totalStudents}
                                                    </span>
                                                </div>
                                                {stats.submissionsCount > 0 && (
                                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className="bg-blue-600 h-2 rounded-full"
                                                            style={{
                                                                width: `${
                                                                    (stats.submissionsCount /
                                                                        stats.totalStudents) *
                                                                    100
                                                                }%`,
                                                            }}
                                                        ></div>
                                                    </div>
                                                )}
                                                {stats.pendingGrading > 0 && (
                                                    <Badge
                                                        variant="destructive"
                                                        className="text-xs"
                                                    >
                                                        {stats.pendingGrading}{" "}
                                                        to grade
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`flex items-center gap-1 ${getStatusColor(
                                                    assignment.due_date,
                                                    assignment.status
                                                )}`}
                                            >
                                                {getStatusIcon(
                                                    assignment.due_date,
                                                    assignment.status
                                                )}
                                                {getStatusText(
                                                    assignment.due_date,
                                                    assignment.status
                                                )}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end space-x-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    title="View Assignment"
                                                >
                                                    <Link
                                                        href={route(
                                                            "teacher.assignments.show",
                                                            assignment.id
                                                        )}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>

                                                {stats.submissionsCount > 0 && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        asChild
                                                        title="View Submissions"
                                                    >
                                                        <Link
                                                            href={route(
                                                                "teacher.assignments.submissions",
                                                                assignment.id
                                                            )}
                                                        >
                                                            <BarChart3 className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                )}

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    title="Edit Assignment"
                                                >
                                                    <Link
                                                        href={route(
                                                            "teacher.assignments.edit",
                                                            assignment.id
                                                        )}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                </Button>

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() =>
                                                        handleDelete(assignment)
                                                    }
                                                    title="Delete Assignment"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>

                    {(!assignments.data || assignments.data.length === 0) && (
                        <div className="text-center py-12">
                            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No Assignments Created
                            </h3>
                            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                                You haven't created any assignments yet. Create
                                your first assignment to get started with
                                managing student submissions.
                            </p>
                            <Button asChild>
                                <Link
                                    href={route("teacher.assignments.create")}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Your First Assignment
                                </Link>
                            </Button>
                        </div>
                    )}

                    {/* Pagination */}
                    {assignments.links && assignments.links.length > 3 && (
                        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-sm text-muted-foreground">
                                Showing {assignments.from} to {assignments.to}{" "}
                                of {assignments.total} assignments
                            </div>
                            <div className="flex flex-wrap gap-1">
                                {assignments.links.map((link, index) => (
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
                                            preserveScroll
                                            preserveState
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
