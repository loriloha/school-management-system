import StudentLayout from "@/Layouts/StudentLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Textarea } from "@/Components/UI/textarea";
import { FileText, Calendar, User, Upload, ArrowLeft, X } from "lucide-react";
import { useState } from "react";

export default function AssignmentSubmit({ assignment }) {
    const { data, setData, post, processing, errors } = useForm({
        submission_text: "",
        attachments: [],
    });

    const [files, setFiles] = useState([]);

    const submit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("submission_text", data.submission_text);

        files.forEach((file, index) => {
            formData.append(`attachments[${index}]`, file);
        });

        post(route("student.assignments.submit.store", assignment.id), {
            preserveScroll: true,
        });
    };

    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files);
        setFiles((prev) => [...prev, ...newFiles]);
        setData("attachments", [...files, ...newFiles]);
    };

    const removeFile = (index) => {
        const newFiles = files.filter((_, i) => i !== index);
        setFiles(newFiles);
        setData("attachments", newFiles);
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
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
                            Submit Assignment
                        </h2>
                        <p className="text-sm text-gray-600">
                            {assignment.title}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Submit - ${assignment.title}`} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Submission Form */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Submission Form</CardTitle>
                            <CardDescription>
                                Complete your assignment submission below
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                {/* Submission Text */}
                                <div className="space-y-2">
                                    <Label htmlFor="submission_text">
                                        Your Work
                                    </Label>
                                    <Textarea
                                        id="submission_text"
                                        value={data.submission_text}
                                        onChange={(e) =>
                                            setData(
                                                "submission_text",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Type your assignment submission here..."
                                        rows={10}
                                        className="resize-none"
                                    />
                                    {errors.submission_text && (
                                        <p className="text-sm text-red-600">
                                            {errors.submission_text}
                                        </p>
                                    )}
                                    <p className="text-sm text-gray-600">
                                        You can write your assignment directly
                                        here or upload files below.
                                    </p>
                                </div>

                                {/* File Upload */}
                                <div className="space-y-4">
                                    <Label>Attachments</Label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                        <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                                        <p className="text-sm text-gray-600 mb-2">
                                            Drag and drop files here, or click
                                            to browse
                                        </p>
                                        <Input
                                            type="file"
                                            multiple
                                            onChange={handleFileChange}
                                            className="hidden"
                                            id="file-upload"
                                        />
                                        <Label
                                            htmlFor="file-upload"
                                            className="cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium"
                                        >
                                            Choose Files
                                        </Label>
                                        <p className="text-xs text-gray-500 mt-2">
                                            Maximum file size: 10MB per file
                                        </p>
                                    </div>

                                    {/* File List */}
                                    {files.length > 0 && (
                                        <div className="space-y-2">
                                            <Label>Selected Files</Label>
                                            {files.map((file, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center justify-between p-3 border rounded-lg"
                                                >
                                                    <div className="flex items-center space-x-3">
                                                        <FileText className="h-5 w-5 text-gray-400" />
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                {file.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {formatFileSize(
                                                                    file.size
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            removeFile(index)
                                                        }
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {errors.attachments && (
                                        <p className="text-sm text-red-600">
                                            {errors.attachments}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        asChild
                                    >
                                        <Link
                                            href={route(
                                                "student.assignments.show",
                                                assignment.id
                                            )}
                                        >
                                            Cancel
                                        </Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing
                                            ? "Submitting..."
                                            : "Submit Assignment"}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Assignment Info */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Assignment Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <h3 className="font-semibold text-lg">
                                    {assignment.title}
                                </h3>
                                <p className="text-sm text-gray-600">
                                    {assignment.subject?.name}
                                </p>
                            </div>
                            <div className="space-y-2 text-sm">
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
                                    <span className="font-medium">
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
                            </div>
                        </CardContent>
                    </Card>

                    {/* Submission Guidelines */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Submission Guidelines
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-gray-600">
                            <p>
                                • Make sure your work is complete before
                                submitting
                            </p>
                            <p>
                                • You can submit text directly or upload files
                            </p>
                            <p>• Maximum file size: 10MB per file</p>
                            <p>• Supported formats: PDF, DOC, DOCX, images</p>
                            <p>
                                • You cannot edit your submission after
                                submitting
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </StudentLayout>
    );
}
