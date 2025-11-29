import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, useForm, router } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Link } from "@inertiajs/react";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Textarea } from "@/Components/UI/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { useState, useEffect } from "react";
import { ArrowLeft, Save, FileText, Calendar, BookOpen } from "lucide-react";

export default function AssignmentCreate({ classes }) {
    const [availableSubjects, setAvailableSubjects] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        title: "",
        description: "",
        instructions: "",
        class_id: "",
        subject_id: "",
        total_marks: "",
        due_date: "",
        status: "published",
        attachments: [],
    });

    // Load subjects when class is selected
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
            setData("subject_id", "");
        }
    }, [data.class_id]);

    const submit = (e) => {
        e.preventDefault();
        post(route("teacher.assignments.store"));
    };

    const handleClassChange = (classId) => {
        setData("class_id", classId);
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.assignments.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Assignments
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Create Assignment
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Create a new assignment for your students
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Create Assignment" />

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
                                        Instructions (Optional)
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
                                    Class Selection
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
                                            handleClassChange(e.target.value)
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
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
                                        Select Subject *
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
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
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
                                            Please select a class first
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Assignment Status */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    Publication Status
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="status">
                                        Assignment Status
                                    </Label>
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) =>
                                            setData("status", e.target.value)
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="published">
                                            Publish Immediately
                                        </option>
                                    </select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600">
                                            {errors.status}
                                        </p>
                                    )}
                                </div>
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
                                        ? "Creating..."
                                        : "Create Assignment"}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    asChild
                                >
                                    <Link
                                        href={route(
                                            "teacher.assignments.index"
                                        )}
                                    >
                                        Cancel
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Quick Tips */}
                        <Card className="bg-card border-border">
                            <CardHeader>
                                <CardTitle className="text-sm">Tips</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm text-muted-foreground">
                                <p>• Provide clear instructions</p>
                                <p>• Set realistic due dates</p>
                                <p>• Specify grading criteria</p>
                                <p>• Consider student workload</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </TeacherLayout>
    );
}
