import { Head, useForm, router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { Textarea } from "@/Components/UI/textarea";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    ArrowLeft,
    Building,
    UserCheck,
    Plus,
    X,
    AlertCircle,
    Edit,
    Trash2,
    Crown,
} from "lucide-react";

export default function EditClass({
    class: classItem,
    teachers,
    subjects,
    existingClasses,
    teachersWithSubjects,
}) {
    const initialTeachers = teachersWithSubjects || [];

    const { data, setData, errors, put, processing } = useForm({
        name: classItem.name || "",
        section: classItem.section || "",
        academic_year:
            classItem.academic_year || new Date().getFullYear().toString(),
        capacity: classItem.capacity || 40,
        description: classItem.description || "",
        teachers: initialTeachers,
    });

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const [teacherSubjects, setTeacherSubjects] = useState({});
    const [loadingSubjects, setLoadingSubjects] = useState({});
    const [duplicateWarning, setDuplicateWarning] = useState("");
    const [editingTeacherIndex, setEditingTeacherIndex] = useState(null);
    const [showAddTeacherForm, setShowAddTeacherForm] = useState(false);

    const showConfirmation = (config) => {
        setDialogState({
            open: true,
            title: config.title,
            message: config.message,
            variant: config.variant || "default",
            confirmText: config.confirmText || "Confirm",
            cancelText: config.cancelText || "Cancel",
            onConfirm: config.onConfirm,
            isLoading: false,
        });
    };

    const fetchSubjectsForTeacher = async (teacherId) => {
        if (!teacherId) return;

        try {
            setLoadingSubjects((prev) => ({ ...prev, [teacherId]: true }));
            const response = await fetch(
                route(
                    "school-admin.classes.get-subjects-by-teacher",
                    teacherId
                ),
                {
                    headers: {
                        Accept: "application/json",
                        "X-CSRF-TOKEN":
                            document.querySelector('meta[name="csrf-token"]')
                                ?.content || "",
                    },
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const subjectsData = await response.json();
            setTeacherSubjects((prev) => ({
                ...prev,
                [teacherId]: subjectsData,
            }));
        } catch (error) {
            console.error(
                "Error fetching subjects for teacher:",
                teacherId,
                error
            );
            setTeacherSubjects((prev) => ({
                ...prev,
                [teacherId]: [],
            }));
        } finally {
            setLoadingSubjects((prev) => ({ ...prev, [teacherId]: false }));
        }
    };

    useEffect(() => {
        initialTeachers.forEach((teacher) => {
            if (teacher.teacher_id && teacher.role === "subject_teacher") {
                fetchSubjectsForTeacher(teacher.teacher_id);
            }
        });
    }, []);

    useEffect(() => {
        if (data.name && data.academic_year) {
            const isDuplicate = existingClasses.some(
                (cls) =>
                    cls.name === data.name &&
                    cls.section === data.section &&
                    cls.academic_year === data.academic_year
            );

            if (isDuplicate) {
                setDuplicateWarning(
                    "A class with this name, section, and academic year already exists."
                );
            } else {
                setDuplicateWarning("");
            }
        } else {
            setDuplicateWarning("");
        }
    }, [data.name, data.section, data.academic_year, existingClasses]);

    // Helper function to get teacher name by ID
    const getTeacherName = (teacherId) => {
        const teacher = teachers.find(
            (t) => t.id.toString() === teacherId.toString()
        );
        return teacher
            ? `${teacher.first_name} ${teacher.last_name}`
            : "Unknown Teacher";
    };

    // Helper function to get subject name by ID
    const getSubjectName = (subjectId) => {
        const subject = subjects.find(
            (s) => s.id.toString() === subjectId.toString()
        );
        return subject ? subject.name : "Unknown Subject";
    };

    const addTeacher = () => {
        setShowAddTeacherForm(true);
        setData("teachers", [
            ...data.teachers,
            { teacher_id: "", role: "subject_teacher", subject_id: "" },
        ]);
        setEditingTeacherIndex(data.teachers.length);
    };

    const removeTeacher = (index) => {
        const teacher = data.teachers[index];
        if (teacher.teacher_id) {
            setTeacherSubjects((prev) => {
                const newState = { ...prev };
                delete newState[teacher.teacher_id];
                return newState;
            });
        }
        const updatedTeachers = data.teachers.filter((_, i) => i !== index);
        setData("teachers", updatedTeachers);
        setEditingTeacherIndex(null);
        setShowAddTeacherForm(false);
    };

    const updateTeacher = (index, field, value) => {
        const updatedTeachers = [...data.teachers];
        updatedTeachers[index] = {
            ...updatedTeachers[index],
            [field]: value,
        };

        if (field === "teacher_id" && value) {
            fetchSubjectsForTeacher(value);
            if (field === "teacher_id") {
                updatedTeachers[index].subject_id = "";
            }
        } else if (field === "role" && value !== "subject_teacher") {
            updatedTeachers[index].subject_id = "";

            // If changing to homeroom, ensure only one homeroom teacher
            if (value === "homeroom") {
                // Remove homeroom role from other teachers
                updatedTeachers.forEach((teacher, i) => {
                    if (i !== index && teacher.role === "homeroom") {
                        updatedTeachers[i].role = "subject_teacher";
                    }
                });
            }
        }

        setData("teachers", updatedTeachers);
    };

    const getSubjectsForTeacher = (teacherId) => {
        return teacherSubjects[teacherId] || [];
    };

    const isSubjectLoading = (teacherId) => {
        return loadingSubjects[teacherId] || false;
    };

    const startEditing = (index) => {
        setEditingTeacherIndex(index);
        setShowAddTeacherForm(false);
    };

    const cancelEditing = () => {
        // If canceling a new teacher addition, remove the empty teacher
        if (
            editingTeacherIndex !== null &&
            data.teachers[editingTeacherIndex] &&
            !data.teachers[editingTeacherIndex].teacher_id
        ) {
            removeTeacher(editingTeacherIndex);
        }
        setEditingTeacherIndex(null);
        setShowAddTeacherForm(false);
    };

    const saveTeacher = (index) => {
        const teacher = data.teachers[index];
        if (!teacher.teacher_id) {
            showConfirmation({
                title: "Missing Information",
                message: "Please select a teacher.",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        if (teacher.role === "subject_teacher" && !teacher.subject_id) {
            showConfirmation({
                title: "Missing Information",
                message: "Please select a subject for the subject teacher.",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        // Ensure only one homeroom teacher
        if (teacher.role === "homeroom") {
            const hasOtherHomeroom = data.teachers.some(
                (t, i) => i !== index && t.teacher_id && t.role === "homeroom"
            );

            if (hasOtherHomeroom) {
                showConfirmation({
                    title: "Multiple Homeroom Teachers",
                    message:
                        "There can only be one homeroom teacher per class. The previous homeroom teacher will be changed to a subject teacher.",
                    variant: "warning",
                    confirmText: "Continue",
                    onConfirm: () => {
                        // Remove homeroom role from other teachers
                        const updatedTeachers = data.teachers.map((t, i) =>
                            i !== index && t.role === "homeroom"
                                ? {
                                      ...t,
                                      role: "subject_teacher",
                                      subject_id: "",
                                  }
                                : t
                        );
                        setData("teachers", updatedTeachers);
                        setEditingTeacherIndex(null);
                        setShowAddTeacherForm(false);
                    },
                });
                return;
            }
        }

        setEditingTeacherIndex(null);
        setShowAddTeacherForm(false);
    };

    // Separate teachers by role
    const homeroomTeachers = data.teachers.filter(
        (teacher) => teacher.teacher_id && teacher.role === "homeroom"
    );
    const subjectTeachers = data.teachers.filter(
        (teacher) => teacher.teacher_id && teacher.role === "subject_teacher"
    );
    const assistantTeachers = data.teachers.filter(
        (teacher) => teacher.teacher_id && teacher.role === "assistant"
    );

    // Teachers being edited or newly added
    const editingTeachers = data.teachers.filter(
        (teacher, index) =>
            editingTeacherIndex === index ||
            (!teacher.teacher_id && showAddTeacherForm)
    );

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!data.name || !data.academic_year) {
            showConfirmation({
                title: "Missing Information",
                message:
                    "Please fill in all required fields (Class Name and Academic Year).",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        if (duplicateWarning) {
            showConfirmation({
                title: "Duplicate Class",
                message:
                    "A class with the same name, section, and academic year already exists. Please use different values.",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        showConfirmation({
            title: "Update Class",
            message: `Are you sure you want to update the class "${data.name}"?`,
            variant: "default",
            confirmText: "Update Class",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                put(route("school-admin.classes.update", classItem.id), {
                    onSuccess: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            open: false,
                            isLoading: false,
                        }));
                        router.get(route("school-admin.academics.index"));
                    },
                    onError: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            isLoading: false,
                        }));
                    },
                });
            },
        });
    };

    const handleCancel = () => {
        const hasChanges = Object.entries(data).some(([key, value]) => {
            if (key === "teachers") {
                return (
                    JSON.stringify(value) !== JSON.stringify(initialTeachers)
                );
            }
            return value !== classItem[key];
        });

        if (hasChanges) {
            showConfirmation({
                title: "Discard Changes",
                message:
                    "You have unsaved changes. Are you sure you want to leave this page?",
                variant: "warning",
                confirmText: "Discard Changes",
                onConfirm: () => {
                    router.get(route("school-admin.academics.index"));
                },
            });
        } else {
            router.get(route("school-admin.academics.index"));
        }
    };

    // Teacher form component for reuse
    const TeacherForm = ({ teacher, index, isNew = false }) => (
        <div className="space-y-3 p-3 border-2 border-dashed border-muted-foreground/25 rounded-lg">
            <div className="space-y-2">
                <Label className="text-sm">Teacher *</Label>
                <Select
                    value={teacher.teacher_id}
                    onValueChange={(value) =>
                        updateTeacher(index, "teacher_id", value)
                    }
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select teacher" />
                    </SelectTrigger>
                    <SelectContent>
                        {teachers.map((teacherItem) => (
                            <SelectItem
                                key={teacherItem.id}
                                value={teacherItem.id.toString()}
                            >
                                {teacherItem.first_name} {teacherItem.last_name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label className="text-sm">Role *</Label>
                <Select
                    value={teacher.role}
                    onValueChange={(value) =>
                        updateTeacher(index, "role", value)
                    }
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="homeroom">Homeroom</SelectItem>
                        <SelectItem value="assistant">Assistant</SelectItem>
                        <SelectItem value="subject_teacher">
                            Subject Teacher
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
            {teacher.role === "subject_teacher" && (
                <div className="space-y-2">
                    <Label className="text-sm">Subject *</Label>
                    <Select
                        value={teacher.subject_id}
                        onValueChange={(value) =>
                            updateTeacher(index, "subject_id", value)
                        }
                        disabled={
                            !teacher.teacher_id ||
                            isSubjectLoading(teacher.teacher_id)
                        }
                    >
                        <SelectTrigger>
                            <SelectValue
                                placeholder={
                                    isSubjectLoading(teacher.teacher_id)
                                        ? "Loading subjects..."
                                        : teacher.teacher_id
                                        ? "Select subject"
                                        : "Select teacher first"
                                }
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {teacher.teacher_id &&
                                getSubjectsForTeacher(teacher.teacher_id).map(
                                    (subjectItem) => (
                                        <SelectItem
                                            key={subjectItem.id}
                                            value={subjectItem.id.toString()}
                                        >
                                            {subjectItem.name}
                                        </SelectItem>
                                    )
                                )}
                        </SelectContent>
                    </Select>
                </div>
            )}
            <div className="flex space-x-2">
                <Button
                    type="button"
                    size="sm"
                    onClick={() => saveTeacher(index)}
                >
                    {isNew ? "Add Teacher" : "Save"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={cancelEditing}
                >
                    Cancel
                </Button>
            </div>
        </div>
    );

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Edit Class</h2>
                    <Button variant="outline" asChild>
                        <a href={route("school-admin.academics.index")}>
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Classes
                        </a>
                    </Button>
                </div>
            }
        >
            <Head title="Edit Class" />
            <form
                onSubmit={handleSubmit}
                className="max-w-7xl mx-auto space-y-6"
            >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <Building className="w-5 h-5" />
                                    <span>Class Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {duplicateWarning && (
                                    <div className="flex items-center space-x-2 p-3 bg-destructive/10 border border-destructive/50 rounded-md">
                                        <AlertCircle className="w-5 h-5 text-destructive" />
                                        <p className="text-sm text-destructive">
                                            {duplicateWarning}
                                        </p>
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-sm">
                                        Class Name *
                                    </Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        placeholder="e.g., Grade 10"
                                        className={
                                            errors.name
                                                ? "border-destructive"
                                                : ""
                                        }
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="section"
                                        className="text-sm"
                                    >
                                        Section
                                    </Label>
                                    <Input
                                        id="section"
                                        value={data.section}
                                        onChange={(e) =>
                                            setData("section", e.target.value)
                                        }
                                        placeholder="e.g., A"
                                        className={
                                            errors.section
                                                ? "border-destructive"
                                                : ""
                                        }
                                    />
                                    {errors.section && (
                                        <p className="text-sm text-destructive">
                                            {errors.section}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="academic_year"
                                        className="text-sm"
                                    >
                                        Academic Year *
                                    </Label>
                                    <Input
                                        id="academic_year"
                                        value={data.academic_year}
                                        onChange={(e) =>
                                            setData(
                                                "academic_year",
                                                e.target.value
                                            )
                                        }
                                        placeholder="e.g., 2025-2026"
                                        className={
                                            errors.academic_year
                                                ? "border-destructive"
                                                : ""
                                        }
                                    />
                                    {errors.academic_year && (
                                        <p className="text-sm text-destructive">
                                            {errors.academic_year}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="capacity"
                                        className="text-sm"
                                    >
                                        Capacity *
                                    </Label>
                                    <Input
                                        id="capacity"
                                        type="number"
                                        value={data.capacity}
                                        onChange={(e) =>
                                            setData(
                                                "capacity",
                                                parseInt(e.target.value)
                                            )
                                        }
                                        placeholder="e.g., 40"
                                        min="1"
                                        className={
                                            errors.capacity
                                                ? "border-destructive"
                                                : ""
                                        }
                                    />
                                    {errors.capacity && (
                                        <p className="text-sm text-destructive">
                                            {errors.capacity}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="description"
                                        className="text-sm"
                                    >
                                        Description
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
                                        placeholder="Enter class description..."
                                        className={
                                            errors.description
                                                ? "border-destructive"
                                                : ""
                                        }
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-destructive">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <UserCheck className="w-5 h-5" />
                                        <span>Teaching Staff</span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addTeacher}
                                        disabled={showAddTeacherForm}
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add Teacher
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Homeroom Teacher Section */}
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 flex items-center">
                                        <Crown className="w-5 h-5 mr-2 text-amber-500" />
                                        Homeroom Teacher
                                    </h3>
                                    {homeroomTeachers.length === 0 ? (
                                        <div className="text-center py-4 text-muted-foreground border rounded-lg">
                                            <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">
                                                No homeroom teacher assigned yet
                                            </p>
                                        </div>
                                    ) : (
                                        homeroomTeachers.map(
                                            (teacher, index) => {
                                                const originalIndex =
                                                    data.teachers.findIndex(
                                                        (t) =>
                                                            t.teacher_id ===
                                                            teacher.teacher_id
                                                    );
                                                return (
                                                    <div
                                                        key={originalIndex}
                                                        className="p-3 border rounded-lg bg-amber-50"
                                                    >
                                                        {editingTeacherIndex ===
                                                        originalIndex ? (
                                                            <TeacherForm
                                                                teacher={
                                                                    teacher
                                                                }
                                                                index={
                                                                    originalIndex
                                                                }
                                                            />
                                                        ) : (
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {getTeacherName(
                                                                            teacher.teacher_id
                                                                        )}
                                                                    </p>
                                                                    <div className="flex items-center mt-1">
                                                                        <Crown className="w-4 h-4 mr-1 text-amber-500" />
                                                                        <span className="text-sm text-amber-700">
                                                                            Homeroom
                                                                            Teacher
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="flex space-x-2">
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() =>
                                                                            startEditing(
                                                                                originalIndex
                                                                            )
                                                                        }
                                                                    >
                                                                        <Edit className="w-4 h-4" />
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() =>
                                                                            removeTeacher(
                                                                                originalIndex
                                                                            )
                                                                        }
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            }
                                        )
                                    )}
                                </div>

                                {/* Subject Teachers Section */}
                                <div>
                                    <h3 className="text-lg font-semibold mb-3">
                                        Subject Teachers
                                    </h3>
                                    {subjectTeachers.length === 0 ? (
                                        <div className="text-center py-4 text-muted-foreground border rounded-lg">
                                            <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">
                                                No subject teachers assigned
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {subjectTeachers.map(
                                                (teacher, index) => {
                                                    const originalIndex =
                                                        data.teachers.findIndex(
                                                            (t) =>
                                                                t.teacher_id ===
                                                                teacher.teacher_id
                                                        );
                                                    return (
                                                        <div
                                                            key={originalIndex}
                                                            className="p-3 border rounded-lg"
                                                        >
                                                            {editingTeacherIndex ===
                                                            originalIndex ? (
                                                                <TeacherForm
                                                                    teacher={
                                                                        teacher
                                                                    }
                                                                    index={
                                                                        originalIndex
                                                                    }
                                                                />
                                                            ) : (
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <p className="font-medium">
                                                                            {getTeacherName(
                                                                                teacher.teacher_id
                                                                            )}
                                                                        </p>
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {getSubjectName(
                                                                                teacher.subject_id
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex space-x-2">
                                                                        <Button
                                                                            type="button"
                                                                            variant="outline"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                startEditing(
                                                                                    originalIndex
                                                                                )
                                                                            }
                                                                        >
                                                                            <Edit className="w-4 h-4" />
                                                                        </Button>
                                                                        <Button
                                                                            type="button"
                                                                            variant="outline"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                removeTeacher(
                                                                                    originalIndex
                                                                                )
                                                                            }
                                                                        >
                                                                            <Trash2 className="w-4 h-4" />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* New Teacher Form - Only show at bottom when adding */}
                                {showAddTeacherForm &&
                                    editingTeachers.map((teacher, index) => {
                                        const originalIndex =
                                            data.teachers.findIndex(
                                                (t) => !t.teacher_id
                                            );
                                        return originalIndex !== -1 ? (
                                            <div key="new-teacher">
                                                <h3 className="text-lg font-semibold mb-3">
                                                    Add New Teacher
                                                </h3>
                                                <TeacherForm
                                                    teacher={teacher}
                                                    index={originalIndex}
                                                    isNew={true}
                                                />
                                            </div>
                                        ) : null;
                                    })}
                            </CardContent>
                        </Card>
                    </div>
                </div>
                <div className="flex justify-end space-x-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={processing}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={processing || duplicateWarning}
                    >
                        {processing ? "Updating..." : "Update Class"}
                    </Button>
                </div>
            </form>
            <ConfirmationDialog
                open={dialogState.open}
                title={dialogState.title}
                message={dialogState.message}
                variant={dialogState.variant}
                confirmText={dialogState.confirmText}
                cancelText={dialogState.cancelText}
                onConfirm={dialogState.onConfirm}
                onOpenChange={(open) => {
                    if (!open) {
                        setDialogState((prev) => ({ ...prev, open: false }));
                    }
                }}
                isLoading={dialogState.isLoading}
            />
        </SchoolAdminLayout>
    );
}
