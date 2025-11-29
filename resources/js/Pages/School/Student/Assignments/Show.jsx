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
import { FileText, Calendar, User, ArrowLeft, Download } from "lucide-react";

export default function AssignmentShow({ assignment, submission }) {
    const getStatusColor = (isSubmitted, status) => {
        if (!isSubmitted) return "bg-red-100 text-red-800 border-red-200";
        if (status === "graded")
            return "bg-green-100 text-green-800 border-green-200";
        return "bg-blue-100 text-blue-800 border-blue-200";
    };

    const getStatusText = (isSubmitted, status, grade) => {
        if (!isSubmitted) return "Not Submitted";
        if (status === "graded") return `Graded: ${grade}`;
        return "Submitted - Awaiting Grade";
    };

    const isOverdue = new Date(assignment.due_date) < new Date();

    return (
        <StudentLayout
            header={
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route("student.assignments.index")}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Assignments
                        </Link>
                    </Button>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            {assignment.title}
                        </h2>
                        <p className="text-sm text-gray-600">
                            {assignment.subject.name}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={assignment.title} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Assignment Details */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Assignment Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="text-lg font-semibold mb-2">
                                    {assignment.title}
                                </h3>
                                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                                    <span className="flex items-center gap-1">
                                        <User className="h-4 w-4" />
                                        {
                                            assignment.teacher.user.first_name
                                        }{" "}
                                        {assignment.teacher.user.last_name}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        Due:{" "}
                                        {new Date(
                                            assignment.due_date
                                        ).toLocaleString()}
                                    </span>
                                    {assignment.total_marks && (
                                        <span>
                                            Total Marks:{" "}
                                            {assignment.total_marks}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {assignment.description && (
                                <div>
                                    <h4 className="font-medium mb-2">
                                        Description
                                    </h4>
                                    <p className="text-gray-700 whitespace-pre-wrap">
                                        {assignment.description}
                                    </p>
                                </div>
                            )}

                            {assignment.instructions && (
                                <div>
                                    <h4 className="font-medium mb-2">
                                        Instructions
                                    </h4>
                                    <p className="text-gray-700 whitespace-pre-wrap">
                                        {assignment.instructions}
                                    </p>
                                </div>
                            )}

                            {assignment.attachments &&
                                assignment.attachments.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Attachments
                                        </h4>
                                        <div className="space-y-2">
                                            {assignment.attachments.map(
                                                (attachment, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-center justify-between p-2 border rounded"
                                                    >
                                                        <span className="text-sm">
                                                            {attachment.name ||
                                                                `Attachment ${
                                                                    index + 1
                                                                }`}
                                                        </span>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            <Download className="h-4 w-4 mr-2" />
                                                            Download
                                                        </Button>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                        </CardContent>
                    </Card>
                </div>

                {/* Submission Status & Actions */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Submission Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Badge
                                variant="outline"
                                className={getStatusColor(
                                    !!submission,
                                    submission?.status,
                                    submission?.grade
                                )}
                            >
                                {getStatusText(
                                    !!submission,
                                    submission?.status,
                                    submission?.grade
                                )}
                            </Badge>

                            {isOverdue && !submission && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                    <p className="text-red-700 text-sm">
                                        This assignment is overdue. Please
                                        submit as soon as possible.
                                    </p>
                                </div>
                            )}

                            {submission ? (
                                <div className="space-y-3">
                                    <div>
                                        <h4 className="font-medium text-sm">
                                            Submitted On
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            {new Date(
                                                submission.submitted_at
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                    {submission.feedback && (
                                        <div>
                                            <h4 className="font-medium text-sm">
                                                Teacher Feedback
                                            </h4>
                                            <p className="text-sm text-gray-600 whitespace-pre-wrap">
                                                {submission.feedback}
                                            </p>
                                        </div>
                                    )}
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <Link
                                            href={route(
                                                "student.assignments.submission",
                                                assignment.id
                                            )}
                                        >
                                            View Submission Details
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <Button className="w-full" asChild>
                                    <Link
                                        href={route(
                                            "student.assignments.submit",
                                            assignment.id
                                        )}
                                    >
                                        Submit Assignment
                                    </Link>
                                </Button>
                            )}
                        </CardContent>
                    </Card>

                    {/* Assignment Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Assignment Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Subject:</span>
                                <span>{assignment.subject.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Teacher:</span>
                                <span>
                                    {assignment.teacher.user.first_name}{" "}
                                    {assignment.teacher.user.last_name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Due Date:</span>
                                <span>
                                    {new Date(
                                        assignment.due_date
                                    ).toLocaleString()}
                                </span>
                            </div>
                            {assignment.total_marks && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">
                                        Total Marks:
                                    </span>
                                    <span>{assignment.total_marks}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </StudentLayout>
    );
}
