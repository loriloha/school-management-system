import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, useForm, Link, router } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Textarea } from "@/Components/UI/textarea";
import { Badge } from "@/Components/UI/badge";
import { useState, useEffect } from "react";
import {
    ArrowLeft,
    Save,
    FileText,
    Calendar,
    BookOpen,
    Eye,
    Users,
    AlertTriangle,
    CheckCircle,
    Clock,
} from "lucide-react";

export default function AssignmentEdit({ assignment, classes }) {
    const [availableSubjects, setAvailableSubjects] = useState([]);

    const { data, setData, put, processing, errors, recentlySuccessful } =
        useForm({
            title: assignment.title || "",
            description: assignment.description || "",
            instructions: assignment.instructions || "",
            class_id: assignment.class_id || "",
            subject_id: assignment.subject_id || "",
            total_marks: assignment.total_marks || "",
            due_date: assignment.due_date
                ? assignment.due_date.slice(0, 16)
                : "",
            status: assignment.status || "draft",
        });

    // Load subjects when class is selected or on initial load
    useEffect(() => {
        if (data.class_id) {
            const selectedClass = classes.find((c) => c.id == data.class_id);
            setAvailableSubjects(selectedClass?.subjects || []);

            // Reset subject_id if it's not available in the new class
            if (
                data.subject_id &&
                !selectedClass?.subjects?.find((s) => s.id == data.subject_id)
            ) {
                setData("subject_id", "");
            }
        } else {
            setAvailableSubjects([]);
        }
    }, [data.class_id]);

    // Initialize subjects for the current assignment's class
    useEffect(() => {
        if (assignment.class_id) {
            const currentClass = classes.find(
                (c) => c.id == assignment.class_id
            );
            setAvailableSubjects(currentClass?.subjects || []);
        }
    }, [assignment.class_id]);

    const submit = (e) => {
        e.preventDefault();
        put(route("teacher.assignments.update", assignment.id));
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "published":
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case "closed":
                return <AlertTriangle className="w-4 h-4 text-blue-500" />;
            default:
                return <Clock className="w-4 h-4 text-gray-500" />;
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const isOverdue = new Date(assignment.due_date) < new Date();

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.assignments.show",
                                    assignment.id
                                )}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Assignment
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Edit Assignment
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Update assignment details and settings
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge
                            variant="outline"
                            className="flex items-center gap-1"
                        >
                            {getStatusIcon(assignment.status)}
                            {assignment.status.charAt(0).toUpperCase() +
                                assignment.status.slice(1)}
                        </Badge>
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.assignments.show",
                                    assignment.id
                                )}
                            >
                                <Eye className="w-4 h-4 mr-2" />
                                View
                            </Link>
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Edit ${assignment.title}`} />

            {recentlySuccessful && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <p className="text-green-800 font-medium">
                            Assignment updated successfully!
                        </p>
                    </div>
                </div>
            )}

            <form onSubmit={submit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Assignment Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Basic Information */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5" />
                                    Assignment Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">
                                        Assignment Title *
                                    </Label>
                                    <Input
                                        id="title"
                                        value={data.title}
                                        onChange={(e) =>
                                            setData("title", e.target.value)
                                        }
                                        placeholder="Enter assignment title"
                                        required
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-red-600">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">
                                        Description *
                                    </Label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                "description",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Describe the assignment requirements..."
                                        rows={4}
                                        required
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-red-600">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="instructions">
                                        Instructions
                                        <span className="text-muted-foreground font-normal">
                                            {" "}
                                            (Optional)
                                        </span>
                                    </Label>
                                    <Textarea
                                        id="instructions"
                                        value={data.instructions}
                                        onChange={(e) =>
                                            setData(
                                                "instructions",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Provide specific instructions for students..."
                                        rows={3}
                                    />
                                    {errors.instructions && (
                                        <p className="text-sm text-red-600">
                                            {errors.instructions}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Grading Information */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BookOpen className="w-5 h-5" />
                                    Grading Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="total_marks">
                                            Total Marks *
                                        </Label>
                                        <Input
                                            id="total_marks"
                                            type="number"
                                            min="0"
                                            step="0.5"
                                            value={data.total_marks}
                                            onChange={(e) =>
                                                setData(
                                                    "total_marks",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="100"
                                            required
                                        />
                                        {errors.total_marks && (
                                            <p className="text-sm text-red-600">
                                                {errors.total_marks}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="due_date">
                                            Due Date *
                                        </Label>
                                        <Input
                                            id="due_date"
                                            type="datetime-local"
                                            value={data.due_date}
                                            onChange={(e) =>
                                                setData(
                                                    "due_date",
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                        {errors.due_date && (
                                            <p className="text-sm text-red-600">
                                                {errors.due_date}
                                            </p>
                                        )}
                                        {isOverdue && (
                                            <p className="text-sm text-amber-600 flex items-center gap-1">
                                                <AlertTriangle className="w-4 h-4" />
                                                This assignment is overdue
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">
                                        Publication Status
                                    </Label>
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) =>
                                            setData("status", e.target.value)
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                    >
                                        <option value="draft">
                                            Draft (Hidden from students)
                                        </option>
                                        <option value="published">
                                            Published (Visible to students)
                                        </option>
                                        <option value="closed">
                                            Closed (No new submissions)
                                        </option>
                                    </select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600">
                                            {errors.status}
                                        </p>
                                    )}
                                    <div className="text-sm text-muted-foreground mt-1">
                                        {data.status === "draft" &&
                                            "Students cannot see this assignment"}
                                        {data.status === "published" &&
                                            "Students can view and submit this assignment"}
                                        {data.status === "closed" &&
                                            "Students can view but cannot submit new work"}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Class Selection & Actions */}
                    <div className="space-y-6">
                        {/* Class Selection */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BookOpen className="w-5 h-5" />
                                    Class Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="class_id">
                                        Select Class *
                                    </Label>
                                    <select
                                        id="class_id"
                                        value={data.class_id}
                                        onChange={(e) =>
                                            setData("class_id", e.target.value)
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        required
                                    >
                                        <option value="">Choose a class</option>
                                        {classes.map((classItem) => (
                                            <option
                                                key={classItem.id}
                                                value={classItem.id}
                                            >
                                                {classItem.name}{" "}
                                                {classItem.section}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.class_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.class_id}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="subject_id">
                                        Subject *
                                    </Label>
                                    <select
                                        id="subject_id"
                                        value={data.subject_id}
                                        onChange={(e) =>
                                            setData(
                                                "subject_id",
                                                e.target.value
                                            )
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                        required
                                        disabled={!data.class_id}
                                    >
                                        <option value="">Select subject</option>
                                        {availableSubjects.map((subject) => (
                                            <option
                                                key={subject.id}
                                                value={subject.id}
                                            >
                                                {subject.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.subject_id && (
                                        <p className="text-sm text-red-600">
                                            {errors.subject_id}
                                        </p>
                                    )}
                                    {!data.class_id && (
                                        <p className="text-sm text-muted-foreground">
                                            Please select a class first to see
                                            available subjects
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Submission Statistics */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-sm">
                                    <Users className="w-4 h-4" />
                                    Submission Status
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Total Students
                                    </span>
                                    <span className="font-medium">
                                        {assignment.class?.students_count || 0}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Submissions
                                    </span>
                                    <span className="font-medium">
                                        {assignment.submissions_count || 0}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Graded
                                    </span>
                                    <span className="font-medium text-green-600">
                                        {assignment.graded_count || 0}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Pending Grading
                                    </span>
                                    <span className="font-medium text-orange-600">
                                        {(assignment.submissions_count || 0) -
                                            (assignment.graded_count || 0)}
                                    </span>
                                </div>

                                {(assignment.submissions_count || 0) > 0 && (
                                    <div className="pt-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "teacher.assignments.submissions",
                                                    assignment.id
                                                )}
                                            >
                                                View All Submissions
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Action Buttons */}
                        <Card className="bg-card border-border">
                            <CardContent className="p-4 space-y-3">
                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={processing}
                                >
                                    <Save className="h-4 w-4 mr-2" />
                                    {processing
                                        ? "Updating..."
                                        : "Update Assignment"}
                                </Button>
                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full"
                                        asChild
                                    >
                                        <Link
                                            href={route(
                                                "teacher.assignments.show",
                                                assignment.id
                                            )}
                                        >
                                            Cancel
                                        </Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => {
                                            if (
                                                confirm(
                                                    "Are you sure you want to delete this assignment? This action cannot be undone."
                                                )
                                            ) {
                                                router.delete(
                                                    route(
                                                        "teacher.assignments.destroy",
                                                        assignment.id
                                                    )
                                                );
                                            }
                                        }}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Important Notes */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Editing Notes
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm text-muted-foreground">
                                <p className="flex items-start gap-2">
                                    <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>
                                        Changing class may affect student access
                                    </span>
                                </p>
                                <p className="flex items-start gap-2">
                                    <Calendar className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>
                                        Extended due dates apply to all students
                                    </span>
                                </p>
                                <p className="flex items-start gap-2">
                                    <Users className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>
                                        Existing submissions will be preserved
                                    </span>
                                </p>
                                <p className="flex items-start gap-2">
                                    <BookOpen className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>Published changes are immediate</span>
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </TeacherLayout>
    );
}
