import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    FileText,
    ArrowLeft,
    Calendar,
    BookOpen,
    CheckCircle,
    Clock,
} from "lucide-react";

export default function AssignmentsStudent({ child, assignments }) {
    const getStatusColor = (assignment) => {
        if (assignment.is_submitted) {
            return assignment.submission_status === "graded"
                ? "bg-green-100 text-green-800 border-green-200"
                : "bg-blue-100 text-blue-800 border-blue-200";
        }
        return new Date(assignment.due_date) < new Date()
            ? "bg-red-100 text-red-800 border-red-200"
            : "bg-orange-100 text-orange-800 border-orange-200";
    };

    const getStatusText = (assignment) => {
        if (assignment.is_submitted) {
            return assignment.submission_status === "graded"
                ? `Graded: ${assignment.grade}`
                : "Submitted";
        }
        return new Date(assignment.due_date) < new Date()
            ? "Overdue"
            : "Pending";
    };

    const getStatusIcon = (assignment) => {
        if (assignment.is_submitted) {
            return assignment.submission_status === "graded" ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
                <CheckCircle className="h-5 w-5 text-blue-600" />
            );
        }
        return new Date(assignment.due_date) < new Date() ? (
            <Clock className="h-5 w-5 text-red-600" />
        ) : (
            <Clock className="h-5 w-5 text-orange-600" />
        );
    };

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.assignments.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Assignments
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                {child.user.first_name}'s Assignments
                            </h2>
                            <p className="text-sm text-gray-600">
                                {child.class?.name} • All assignments and
                                submissions
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`${child.user.first_name}'s Assignments`} />

            <div className="space-y-6">
                {/* Assignment Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {assignments.length}
                                    </p>
                                </div>
                                <FileText className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Pending
                                    </p>
                                    <p className="text-2xl font-bold text-orange-600">
                                        {
                                            assignments.filter(
                                                (a) =>
                                                    !a.is_submitted &&
                                                    new Date(a.due_date) >=
                                                        new Date()
                                            ).length
                                        }
                                    </p>
                                </div>
                                <Clock className="h-8 w-8 text-orange-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Submitted
                                    </p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {
                                            assignments.filter(
                                                (a) => a.is_submitted
                                            ).length
                                        }
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Graded
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {
                                            assignments.filter(
                                                (a) =>
                                                    a.submission_status ===
                                                    "graded"
                                            ).length
                                        }
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Assignments List */}
                <Card>
                    <CardHeader>
                        <CardTitle>All Assignments</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {assignments.length > 0 ? (
                            <div className="space-y-4">
                                {assignments.map((assignment) => (
                                    <div
                                        key={assignment.id}
                                        className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex items-center space-x-4 flex-1">
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center">
                                                {getStatusIcon(assignment)}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold">
                                                    {assignment.title}
                                                </h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {assignment.subject} •{" "}
                                                    {assignment.teacher}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Due:{" "}
                                                    {new Date(
                                                        assignment.due_date
                                                    ).toLocaleDateString()}
                                                </p>
                                                {assignment.description && (
                                                    <p className="text-sm mt-2 line-clamp-2">
                                                        {assignment.description}
                                                    </p>
                                                )}
                                                {assignment.total_marks && (
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Total marks:{" "}
                                                        {assignment.total_marks}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <Badge
                                                className={getStatusColor(
                                                    assignment
                                                )}
                                            >
                                                {getStatusText(assignment)}
                                            </Badge>
                                            {assignment.submitted_at && (
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Submitted:{" "}
                                                    {new Date(
                                                        assignment.submitted_at
                                                    ).toLocaleDateString()}
                                                </p>
                                            )}
                                            {assignment.graded_at && (
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Graded:{" "}
                                                    {new Date(
                                                        assignment.graded_at
                                                    ).toLocaleDateString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground">
                                <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
                                <h3 className="text-lg font-semibold mb-2">
                                    No Assignments
                                </h3>
                                <p className="mb-4">
                                    No assignments found for this period.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex justify-between">
                    <Button variant="outline" asChild>
                        <Link href={route("guardian.children.show", child.id)}>
                            Back to Child Profile
                        </Link>
                    </Button>
                    <Button variant="outline">
                        <Calendar className="w-4 h-4 mr-2" />
                        Assignment Calendar
                    </Button>
                </div>
            </div>
        </GuardianLayout>
    );
}
