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
import { Input } from "@/Components/UI/input";
import {
    FileText,
    Calendar,
    Search,
    CheckCircle,
    Clock,
    AlertCircle,
} from "lucide-react";
import { useState } from "react";

export default function AssignmentsIndex({ assignments: initialAssignments }) {
    const [assignments] = useState(initialAssignments || []);
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState("all");

    const filteredAssignments = assignments.filter((assignment) => {
        const matchesSearch =
            assignment.title
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            assignment.subject
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());

        if (filter === "submitted")
            return matchesSearch && assignment.is_submitted;
        if (filter === "pending")
            return matchesSearch && !assignment.is_submitted;
        if (filter === "graded")
            return matchesSearch && assignment.submission_status === "graded";

        return matchesSearch;
    });

    const getStatusColor = (assignment) => {
        if (assignment.is_submitted) {
            if (assignment.submission_status === "graded") {
                return "bg-green-100 text-green-800 border-green-200";
            }
            return "bg-blue-100 text-blue-800 border-blue-200";
        }
        if (new Date(assignment.due_date) < new Date()) {
            return "bg-red-100 text-red-800 border-red-200";
        }
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
    };

    const getStatusIcon = (assignment) => {
        if (assignment.is_submitted) {
            if (assignment.submission_status === "graded") {
                return <CheckCircle className="h-4 w-4" />;
            }
            return <Clock className="h-4 w-4" />;
        }
        if (new Date(assignment.due_date) < new Date()) {
            return <AlertCircle className="h-4 w-4" />;
        }
        return <Clock className="h-4 w-4" />;
    };

    const getStatusText = (assignment) => {
        if (assignment.is_submitted) {
            if (assignment.submission_status === "graded") {
                return `Graded: ${assignment.grade || "N/A"}`;
            }
            return "Submitted";
        }
        if (new Date(assignment.due_date) < new Date()) {
            return "Overdue";
        }
        return "Pending";
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Assignments
                </h2>
            }
        >
            <Head title="Assignments" />

            <div className="space-y-6">
                {/* Filters and Search */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search assignments..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant={
                                        filter === "all" ? "default" : "outline"
                                    }
                                    onClick={() => setFilter("all")}
                                >
                                    All
                                </Button>
                                <Button
                                    variant={
                                        filter === "pending"
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setFilter("pending")}
                                >
                                    Pending
                                </Button>
                                <Button
                                    variant={
                                        filter === "submitted"
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setFilter("submitted")}
                                >
                                    Submitted
                                </Button>
                                <Button
                                    variant={
                                        filter === "graded"
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setFilter("graded")}
                                >
                                    Graded
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Assignments List */}
                {filteredAssignments.length > 0 ? (
                    <div className="grid gap-4">
                        {filteredAssignments.map((assignment) => (
                            <Card
                                key={assignment.id}
                                className="hover:shadow-md transition-shadow"
                            >
                                <CardContent className="p-6">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-start gap-3">
                                                <div
                                                    className={`p-2 rounded-lg ${
                                                        assignment.is_submitted
                                                            ? "bg-green-100 text-green-600"
                                                            : "bg-blue-100 text-blue-600"
                                                    }`}
                                                >
                                                    <FileText className="h-5 w-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-semibold text-lg mb-1">
                                                        {assignment.title ||
                                                            "Untitled Assignment"}
                                                    </h3>
                                                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
                                                        <span className="flex items-center gap-1">
                                                            <FileText className="h-4 w-4" />
                                                            {assignment.subject ||
                                                                "No Subject"}
                                                        </span>
                                                        <span>
                                                            Teacher:{" "}
                                                            {assignment.teacher ||
                                                                "Unknown Teacher"}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="h-4 w-4" />
                                                            Due:{" "}
                                                            {assignment.due_date ||
                                                                "No due date"}
                                                        </span>
                                                    </div>
                                                    {assignment.total_marks && (
                                                        <p className="text-sm text-gray-600">
                                                            Total Marks:{" "}
                                                            {
                                                                assignment.total_marks
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row gap-3 items-start">
                                            <Badge
                                                variant="outline"
                                                className={getStatusColor(
                                                    assignment
                                                )}
                                            >
                                                <span className="flex items-center gap-1">
                                                    {getStatusIcon(assignment)}
                                                    {getStatusText(assignment)}
                                                </span>
                                            </Badge>

                                            <div className="flex gap-2">
                                                {assignment.is_submitted ? (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={route(
                                                                "student.assignments.submission",
                                                                assignment.id
                                                            )}
                                                        >
                                                            View Submission
                                                        </Link>
                                                    </Button>
                                                ) : (
                                                    <Button size="sm" asChild>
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
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route(
                                                            "student.assignments.show",
                                                            assignment.id
                                                        )}
                                                    >
                                                        View Details
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <FileText className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                No assignments found
                            </h3>
                            <p className="text-gray-600 mb-4">
                                {searchTerm || filter !== "all"
                                    ? "Try adjusting your search or filter criteria."
                                    : "You have no assignments at the moment."}
                            </p>
                            {(searchTerm || filter !== "all") && (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setFilter("all");
                                    }}
                                >
                                    Clear filters
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </StudentLayout>
    );
}
