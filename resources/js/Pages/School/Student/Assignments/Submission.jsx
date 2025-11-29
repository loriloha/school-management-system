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
import {
    FileText,
    Calendar,
    User,
    Download,
    ArrowLeft,
    CheckCircle,
    Image,
    Archive,
} from "lucide-react";

export default function AssignmentSubmission({ assignment, submission }) {
    const getStatusColor = (status, grade) => {
        if (status === "graded")
            return "bg-green-100 text-green-800 border-green-200";
        if (status === "submitted")
            return "bg-blue-100 text-blue-800 border-blue-200";
        return "bg-gray-100 text-gray-800 border-gray-200";
    };

    const getStatusText = (status, grade) => {
        if (status === "graded")
            return `Graded: ${grade}/${assignment.total_marks}`;
        if (status === "submitted") return "Submitted - Awaiting Grade";
        return "Submitted";
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "Unknown size";
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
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

    const handleDownload = (attachment, index) => {
        if (attachment.download_url) {
            // Use the provided download URL
            window.open(attachment.download_url, "_blank");
        } else if (attachment.url) {
            // Fallback to direct URL
            window.open(attachment.url, "_blank");
        } else {
            // Fallback to API endpoint
            const downloadUrl = route(
                "student.assignments.submission.download",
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
        if (
            attachment.mime_type &&
            attachment.mime_type !== "application/octet-stream"
        ) {
            return attachment.mime_type;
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

    return (
        <StudentLayout
            header={
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link
                            href={route(
                                "student.assignments.show",
                                assignment.id
                            )}
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Assignment
                        </Link>
                    </Button>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Submission Details
                        </h2>
                        <p className="text-sm text-gray-600">
                            {assignment.title}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Submission - ${assignment.title}`} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Submission Details */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Submission</CardTitle>
                            <CardDescription>
                                Submitted on{" "}
                                {new Date(
                                    submission.submitted_at
                                ).toLocaleString()}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Status */}
                            <div className="flex items-center justify-between">
                                <Badge
                                    variant="outline"
                                    className={getStatusColor(
                                        submission.status,
                                        submission.grade
                                    )}
                                >
                                    {getStatusText(
                                        submission.status,
                                        submission.grade
                                    )}
                                </Badge>
                                {submission.status === "graded" && (
                                    <div className="flex items-center gap-2 text-green-600">
                                        <CheckCircle className="h-5 w-5" />
                                        <span className="font-medium">
                                            Graded
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Submission Text */}
                            {submission.submission_text && (
                                <div>
                                    <h4 className="font-medium mb-2">
                                        Your Work
                                    </h4>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="whitespace-pre-wrap">
                                            {submission.submission_text}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Attachments */}
                            {submission.attachments &&
                                submission.attachments.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Attachments
                                        </h4>
                                        <div className="space-y-2">
                                            {submission.attachments.map(
                                                (attachment, index) => (
                                                    <div
                                                        key={index}
                                                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                                    >
                                                        <div className="flex items-center space-x-3">
                                                            <FileIcon
                                                                fileName={getFileName(
                                                                    attachment,
                                                                    index
                                                                )}
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-sm font-medium truncate">
                                                                    {getFileName(
                                                                        attachment,
                                                                        index
                                                                    )}
                                                                </p>
                                                                <div className="flex items-center space-x-2 text-xs text-gray-500">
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
                                                                handleDownload(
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
                                <div className="text-center py-4 text-gray-500">
                                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p>No attachments submitted</p>
                                </div>
                            )}

                            {/* Teacher Feedback */}
                            {submission.feedback && (
                                <div>
                                    <h4 className="font-medium mb-2">
                                        Teacher Feedback
                                    </h4>
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                        <p className="whitespace-pre-wrap">
                                            {submission.feedback}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Assignment Info & Actions */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Assignment Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div>
                                <h3 className="font-semibold">
                                    {assignment.title}
                                </h3>
                                <p className="text-gray-600">
                                    {assignment.subject?.name}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">
                                        Teacher:
                                    </span>
                                    <span>
                                        {assignment.teacher?.user?.first_name}{" "}
                                        {assignment.teacher?.user?.last_name}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">
                                        Due Date:
                                    </span>
                                    <span>
                                        {new Date(
                                            assignment.due_date
                                        ).toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">
                                        Submitted:
                                    </span>
                                    <span>
                                        {new Date(
                                            submission.submitted_at
                                        ).toLocaleString()}
                                    </span>
                                </div>
                                {submission.graded_at && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Graded:
                                        </span>
                                        <span>
                                            {new Date(
                                                submission.graded_at
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                )}
                                {submission.grade && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Grade:
                                        </span>
                                        <span className="font-semibold">
                                            {submission.grade}/
                                            {assignment.total_marks}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button
                                variant="outline"
                                className="w-full"
                                asChild
                            >
                                <Link
                                    href={route(
                                        "student.assignments.show",
                                        assignment.id
                                    )}
                                >
                                    View Assignment Details
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                asChild
                            >
                                <Link href={route("student.assignments.index")}>
                                    Back to Assignments
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </StudentLayout>
    );
}
