import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link, useForm, router } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Textarea } from "@/Components/UI/textarea";
import { Badge } from "@/Components/UI/badge";
import { Progress } from "@/Components/UI/progress";
import {
    ArrowLeft,
    Save,
    FileText,
    User,
    Calendar,
    Download,
    CheckCircle,
    Clock,
    ArrowRight,
    ArrowLeft as ArrowLeftIcon,
    Star,
    MessageSquare,
    AlertTriangle,
    FileDown,
    Image,
    Archive,
} from "lucide-react";
import { useState, useEffect } from "react";

export default function SubmissionDetail({
    submission,
    assignment,
    nextSubmission,
    previousSubmission,
}) {
    const { data, setData, patch, processing, errors, recentlySuccessful } =
        useForm({
            grade: submission.grade || "",
            feedback: submission.feedback || "",
        });

    const [localGrade, setLocalGrade] = useState(data.grade);

    useEffect(() => {
        setLocalGrade(data.grade);
    }, [data.grade]);

    const submit = (e) => {
        e.preventDefault();
        patch(
            route("teacher.assignments.submissions.grade", {
                assignment: assignment.id,
                submission: submission.id,
            })
        );
    };

    const handleGradeChange = (value) => {
        setLocalGrade(value);
        setData("grade", value);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "Unknown size";
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const getGradeColor = (grade) => {
        if (!grade) return "text-gray-600";
        const percentage = (grade / assignment.total_marks) * 100;
        if (percentage >= 90) return "text-green-600";
        if (percentage >= 80) return "text-blue-600";
        if (percentage >= 70) return "text-yellow-600";
        if (percentage >= 60) return "text-orange-600";
        return "text-red-600";
    };

    const getGradeBadgeColor = (grade) => {
        if (!grade) return "bg-gray-100 text-gray-800 border-gray-200";
        const percentage = (grade / assignment.total_marks) * 100;
        if (percentage >= 90)
            return "bg-green-100 text-green-800 border-green-200";
        if (percentage >= 80)
            return "bg-blue-100 text-blue-800 border-blue-200";
        if (percentage >= 70)
            return "bg-yellow-100 text-yellow-800 border-yellow-200";
        if (percentage >= 60)
            return "bg-orange-100 text-orange-800 border-orange-200";
        return "bg-red-100 text-red-800 border-red-200";
    };

    const getGradeLetter = (grade) => {
        if (!grade) return "-";
        const percentage = (grade / assignment.total_marks) * 100;
        if (percentage >= 90) return "A";
        if (percentage >= 80) return "B";
        if (percentage >= 70) return "C";
        if (percentage >= 60) return "D";
        return "F";
    };

    const calculateGradePercentage = (grade) => {
        if (!grade) return 0;
        return Math.round((grade / assignment.total_marks) * 100);
    };

    const isGraded = submission.grade !== null && submission.grade !== "";
    const isLate =
        new Date(submission.submitted_at) > new Date(assignment.due_date);

    const downloadAttachment = (attachment, index) => {
        if (attachment.download_url) {
            // Use the provided download URL
            window.open(attachment.download_url, "_blank");
        } else if (attachment.url) {
            // Fallback to direct URL
            window.open(attachment.url, "_blank");
        } else {
            // Fallback to API endpoint
            const downloadUrl = route(
                "teacher.assignments.submissions.download",
                {
                    submission: submission.id,
                    attachmentIndex: index,
                }
            );
            window.open(downloadUrl, "_blank");
        }
    };

    const getFileName = (attachment, index) => {
        // Priority order for filename
        if (attachment.original_name) {
            return attachment.original_name;
        }
        if (attachment.name) {
            return attachment.name;
        }
        if (attachment.filename) {
            return attachment.filename;
        }
        if (typeof attachment === "string") {
            // Extract filename from path
            return attachment.split("/").pop() || `Attachment ${index + 1}`;
        }
        return `Attachment ${index + 1}`;
    };

    const getFileSize = (attachment) => {
        if (attachment.size) {
            return formatFileSize(attachment.size);
        }
        return "Unknown size";
    };

    const getFileType = (attachment) => {
        if (attachment.mime_type) {
            return attachment.mime_type;
        }
        if (attachment.type) {
            return attachment.type;
        }

        // Guess from filename
        const fileName = getFileName(attachment);
        const extension = fileName.split(".").pop()?.toLowerCase();

        const typeMap = {
            pdf: "PDF Document",
            doc: "Word Document",
            docx: "Word Document",
            txt: "Text File",
            jpg: "JPEG Image",
            jpeg: "JPEG Image",
            png: "PNG Image",
            gif: "GIF Image",
            zip: "ZIP Archive",
            rar: "RAR Archive",
            mp4: "MP4 Video",
            mp3: "MP3 Audio",
        };

        return typeMap[extension] || "File";
    };

    const quickGradeSuggestions = [
        { label: "Excellent", grade: assignment.total_marks * 0.95 },
        { label: "Good", grade: assignment.total_marks * 0.85 },
        { label: "Average", grade: assignment.total_marks * 0.75 },
        { label: "Needs Improvement", grade: assignment.total_marks * 0.65 },
    ];

    // Calculate days late
    const getDaysLate = () => {
        if (!isLate) return 0;
        const dueDate = new Date(assignment.due_date);
        const submittedDate = new Date(submission.submitted_at);
        const diffTime = Math.abs(submittedDate - dueDate);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const FileIcon = ({ fileName, className = "h-5 w-5" }) => {
        const extension = fileName.split(".").pop()?.toLowerCase();

        const iconMap = {
            pdf: <FileText className={`${className} text-red-500`} />,
            doc: <FileText className={`${className} text-blue-500`} />,
            docx: <FileText className={`${className} text-blue-500`} />,
            txt: <FileText className={`${className} text-gray-500`} />,
            jpg: <Image className={`${className} text-green-500`} />,
            jpeg: <Image className={`${className} text-green-500`} />,
            png: <Image className={`${className} text-green-500`} />,
            gif: <Image className={`${className} text-green-500`} />,
            zip: <Archive className={`${className} text-yellow-500`} />,
            rar: <Archive className={`${className} text-yellow-500`} />,
            mp4: <FileText className={`${className} text-purple-500`} />,
            mp3: <FileText className={`${className} text-purple-500`} />,
        };

        return (
            iconMap[extension] || (
                <FileText className={`${className} text-gray-400`} />
            )
        );
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.assignments.submissions",
                                    assignment.id
                                )}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Submissions
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Grade Submission
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {assignment.title} •{" "}
                                {submission.student.user.first_name}{" "}
                                {submission.student.user.last_name}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        {isGraded && (
                            <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800 border-green-200"
                            >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Graded
                            </Badge>
                        )}
                        {isLate && (
                            <Badge
                                variant="outline"
                                className="bg-yellow-100 text-yellow-800 border-yellow-200"
                            >
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Late
                            </Badge>
                        )}
                    </div>
                </div>
            }
        >
            <Head
                title={`Grade - ${submission.student.user.first_name} ${submission.student.user.last_name}`}
            />

            {recentlySuccessful && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <p className="text-green-800 font-medium">
                            Grade saved successfully!
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Submission Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Student Information */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Student Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                                    <User className="h-8 w-8 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-foreground text-lg">
                                        {submission.student.user.first_name}{" "}
                                        {submission.student.user.last_name}
                                    </h3>
                                    <p className="text-muted-foreground">
                                        {submission.student.user.email}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Admission:{" "}
                                        {submission.student.admission_number}
                                    </p>
                                </div>
                                {isGraded && (
                                    <div className="text-right">
                                        <div
                                            className={`text-2xl font-bold ${getGradeColor(
                                                submission.grade
                                            )}`}
                                        >
                                            {submission.grade}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            / {assignment.total_marks}
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className={getGradeBadgeColor(
                                                submission.grade
                                            )}
                                        >
                                            {getGradeLetter(submission.grade)} (
                                            {calculateGradePercentage(
                                                submission.grade
                                            )}
                                            %)
                                        </Badge>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                    <label className="text-muted-foreground block mb-1">
                                        Submitted
                                    </label>
                                    <div className="flex items-center space-x-1">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-medium">
                                            {formatDate(
                                                submission.submitted_at
                                            )}
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-muted-foreground block mb-1">
                                        Status
                                    </label>
                                    <Badge
                                        variant="outline"
                                        className={
                                            isLate
                                                ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                                                : "bg-green-100 text-green-800 border-green-200"
                                        }
                                    >
                                        {isLate ? "Late Submission" : "On Time"}
                                    </Badge>
                                </div>
                                <div>
                                    <label className="text-muted-foreground block mb-1">
                                        Time After Due
                                    </label>
                                    <p className="font-medium">
                                        {isLate ? (
                                            <span className="text-yellow-600">
                                                {getDaysLate()} days late
                                            </span>
                                        ) : (
                                            "On time"
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-muted-foreground block mb-1">
                                        Graded
                                    </label>
                                    <p className="font-medium">
                                        {submission.graded_at
                                            ? formatDate(submission.graded_at)
                                            : "Not graded"}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Submission Content */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                Submission Content
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {submission.submission_text ? (
                                <div>
                                    <div className="bg-muted/30 p-4 rounded-lg border">
                                        <div className="prose prose-sm max-w-none whitespace-pre-wrap leading-relaxed">
                                            {submission.submission_text}
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
                                        <span>
                                            {
                                                submission.submission_text.split(
                                                    /\s+/
                                                ).length
                                            }{" "}
                                            words
                                        </span>
                                        <span>
                                            {submission.submission_text.length}{" "}
                                            characters
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>No text content submitted</p>
                                </div>
                            )}

                            {/* Attachments */}
                            {submission.attachments &&
                                submission.attachments.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                                            <FileDown className="w-4 h-4" />
                                            Attachments (
                                            {submission.attachments.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {submission.attachments.map(
                                                (attachment, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                                                    >
                                                        <div className="flex items-center space-x-3">
                                                            {/* Replace FileText with FileIcon */}
                                                            <FileIcon
                                                                fileName={getFileName(
                                                                    attachment,
                                                                    index
                                                                )}
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="font-medium text-foreground text-sm truncate">
                                                                    {getFileName(
                                                                        attachment,
                                                                        index
                                                                    )}
                                                                </p>
                                                                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                                                                    <span>
                                                                        {getFileType(
                                                                            attachment
                                                                        )}
                                                                    </span>
                                                                    <span>
                                                                        •
                                                                    </span>
                                                                    <span>
                                                                        {getFileSize(
                                                                            attachment
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                downloadAttachment(
                                                                    attachment,
                                                                    index
                                                                )
                                                            }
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

                            {(!submission.attachments ||
                                submission.attachments.length === 0) && (
                                <div className="text-center py-4 text-muted-foreground">
                                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                                    {/* Or use FileDown */}
                                    <p>No attachments submitted</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Grading Panel */}
                <div className="space-y-6">
                    <form onSubmit={submit}>
                        {/* Grading Form */}
                        <Card className="bg-card border-border sticky top-6">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Star className="w-5 h-5" />
                                    Grading
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Quick Grade Suggestions */}
                                <div className="space-y-2">
                                    <Label>Quick Grade</Label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {quickGradeSuggestions.map(
                                            (suggestion, index) => (
                                                <Button
                                                    key={index}
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="text-xs h-9"
                                                    onClick={() =>
                                                        handleGradeChange(
                                                            Math.round(
                                                                suggestion.grade
                                                            )
                                                        )
                                                    }
                                                >
                                                    {suggestion.label}
                                                </Button>
                                            )
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="grade">
                                        Grade (out of {assignment.total_marks})
                                    </Label>
                                    <Input
                                        id="grade"
                                        type="number"
                                        min="0"
                                        max={assignment.total_marks}
                                        step="0.5"
                                        value={localGrade}
                                        onChange={(e) =>
                                            handleGradeChange(e.target.value)
                                        }
                                        placeholder="Enter grade"
                                        className="text-lg font-medium"
                                    />
                                    {errors.grade && (
                                        <p className="text-sm text-red-600">
                                            {errors.grade}
                                        </p>
                                    )}

                                    {localGrade && (
                                        <div className="space-y-2 mt-2">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-muted-foreground">
                                                    Grade:
                                                </span>
                                                <span
                                                    className={`font-bold ${getGradeColor(
                                                        localGrade
                                                    )}`}
                                                >
                                                    {localGrade} /{" "}
                                                    {assignment.total_marks}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-muted-foreground">
                                                    Percentage:
                                                </span>
                                                <span className="font-bold">
                                                    {calculateGradePercentage(
                                                        localGrade
                                                    )}
                                                    %
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-muted-foreground">
                                                    Letter Grade:
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className={getGradeBadgeColor(
                                                        localGrade
                                                    )}
                                                >
                                                    {getGradeLetter(localGrade)}
                                                </Badge>
                                            </div>
                                            <Progress
                                                value={calculateGradePercentage(
                                                    localGrade
                                                )}
                                                className="h-2"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="feedback"
                                        className="flex items-center gap-2"
                                    >
                                        <MessageSquare className="w-4 h-4" />
                                        Feedback
                                    </Label>
                                    <Textarea
                                        id="feedback"
                                        value={data.feedback}
                                        onChange={(e) =>
                                            setData("feedback", e.target.value)
                                        }
                                        placeholder="Provide constructive feedback to help the student improve..."
                                        rows={6}
                                        className="resize-none"
                                    />
                                    {errors.feedback && (
                                        <p className="text-sm text-red-600">
                                            {errors.feedback}
                                        </p>
                                    )}
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>
                                            Character count:{" "}
                                            {data.feedback.length}
                                        </span>
                                        <span>
                                            Recommended: 50-200 characters
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={processing}
                                    size="lg"
                                >
                                    <Save className="h-4 w-4 mr-2" />
                                    {processing
                                        ? "Saving..."
                                        : isGraded
                                        ? "Update Grade"
                                        : "Save Grade"}
                                </Button>

                                {/* Navigation between submissions */}
                                {(previousSubmission || nextSubmission) && (
                                    <div className="flex space-x-2 pt-4 border-t">
                                        {previousSubmission && (
                                            <Button
                                                variant="outline"
                                                className="flex-1"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "teacher.assignments.submission.detail",
                                                        {
                                                            assignment:
                                                                assignment.id,
                                                            submission:
                                                                previousSubmission.id,
                                                        }
                                                    )}
                                                >
                                                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                                                    Previous
                                                </Link>
                                            </Button>
                                        )}
                                        {nextSubmission && (
                                            <Button
                                                variant="outline"
                                                className="flex-1"
                                                asChild
                                            >
                                                <Link
                                                    href={route(
                                                        "teacher.assignments.submission.detail",
                                                        {
                                                            assignment:
                                                                assignment.id,
                                                            submission:
                                                                nextSubmission.id,
                                                        }
                                                    )}
                                                >
                                                    Next
                                                    <ArrowRight className="h-4 w-4 ml-2" />
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </form>

                    {/* Assignment Details */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm">
                                <FileText className="w-4 h-4" />
                                Assignment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Title
                                </span>
                                <span className="font-medium text-right">
                                    {assignment.title}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Total Marks
                                </span>
                                <span className="font-medium">
                                    {assignment.total_marks}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Due Date
                                </span>
                                <span className="font-medium">
                                    {formatDate(assignment.due_date)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Class
                                </span>
                                <span className="font-medium">
                                    {assignment.class?.name}
                                </span>
                            </div>
                            {assignment.subject && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Subject
                                    </span>
                                    <span className="font-medium">
                                        {assignment.subject.name}
                                    </span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Current Feedback Preview */}
                    {isGraded && submission.feedback && (
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="text-sm flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4" />
                                    Current Feedback
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-sm whitespace-pre-wrap">
                                    {submission.feedback}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Last updated:{" "}
                                    {submission.graded_at
                                        ? formatDate(submission.graded_at)
                                        : "N/A"}
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </TeacherLayout>
    );
}
