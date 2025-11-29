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
    Calendar,
    CheckCircle,
} from "lucide-react";

export default function Create({
    teachers,
    subjects,
    existingClasses = [],
    academicYears = [],
}) {
    const { data, setData, errors, post, processing } = useForm({
        name: "",
        section: "",
        academic_year_id: "", // Changed to academic_year_id
        capacity: 40,
        description: "",
        teachers: [],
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

    // Fetch subjects for a specific teacher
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
            const subjects = await response.json();
            console.log("Fetched subjects for teacher", teacherId, subjects);
            setTeacherSubjects((prev) => ({
                ...prev,
                [teacherId]: subjects,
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

    // Check for duplicate class
    useEffect(() => {
        if (data.name && data.academic_year_id) {
            // Find the selected academic year
            const selectedAcademicYear = academicYears.find(
                (ay) => ay.id == data.academic_year_id
            );

            if (selectedAcademicYear) {
                const isDuplicate = existingClasses.some(
                    (cls) =>
                        cls.name === data.name &&
                        cls.section === data.section &&
                        cls.academic_year === selectedAcademicYear.year_name
                );

                if (isDuplicate) {
                    setDuplicateWarning(
                        "A class with this name, section, and academic year already exists."
                    );
                } else {
                    setDuplicateWarning("");
                }
            }
        } else {
            setDuplicateWarning("");
        }
    }, [
        data.name,
        data.section,
        data.academic_year_id,
        existingClasses,
        academicYears,
    ]);

    const addTeacher = () => {
        setData("teachers", [
            ...data.teachers,
            { teacher_id: "", role: "subject_teacher", subject_id: "" },
        ]);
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
    };

    const updateTeacher = (index, field, value) => {
        const updatedTeachers = data.teachers.map((teacher, i) =>
            i === index ? { ...teacher, [field]: value } : teacher
        );

        setData("teachers", updatedTeachers);

        if (field === "teacher_id" && value) {
            fetchSubjectsForTeacher(value);
            const teacherWithNewSubject = updatedTeachers.map((tch, i) =>
                i === index ? { ...tch, subject_id: "" } : tch
            );
            setData("teachers", teacherWithNewSubject);
        } else if (field === "role" && value !== "subject_teacher") {
            const teacherWithClearedSubject = updatedTeachers.map((tch, i) =>
                i === index ? { ...tch, subject_id: "" } : tch
            );
            setData("teachers", teacherWithClearedSubject);
        }
    };

    const getSubjectsForTeacher = (teacherId) => {
        console.log(
            "Subjects for teacher",
            teacherId,
            teacherSubjects[teacherId] || []
        );
        return teacherSubjects[teacherId] || [];
    };

    const isSubjectLoading = (teacherId) => {
        console.log(
            "Loading state for teacher",
            teacherId,
            loadingSubjects[teacherId] || false
        );
        return loadingSubjects[teacherId] || false;
    };

    // Get current academic year (if any)
    const getCurrentAcademicYear = () => {
        return academicYears.find((ay) => ay.is_current);
    };

    // Format academic year display
    const formatAcademicYearDisplay = (academicYear) => {
        const startDate = new Date(academicYear.start_date).getFullYear();
        const endDate = new Date(academicYear.end_date).getFullYear();
        return `${academicYear.year_name} (${startDate}-${endDate})`;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!data.name || !data.academic_year_id) {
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

        // Find the selected academic year for the confirmation message
        const selectedAcademicYear = academicYears.find(
            (ay) => ay.id == data.academic_year_id
        );
        const academicYearName = selectedAcademicYear
            ? selectedAcademicYear.year_name
            : "Unknown";

        const isDuplicate = existingClasses.some((cls) => {
            if (!selectedAcademicYear) return false;
            return (
                cls.name === data.name &&
                cls.section === data.section &&
                cls.academic_year === selectedAcademicYear.year_name
            );
        });

        if (isDuplicate) {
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
            title: "Create Class",
            message: `Are you sure you want to create the class "${data.name}" for academic year ${academicYearName}?`,
            variant: "default",
            confirmText: "Create Class",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                post(route("school-admin.classes.store"), {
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
        const hasData = Object.values(data).some((value) => {
            if (Array.isArray(value)) return value.length > 0;
            return value !== "" && value !== null && value !== undefined;
        });

        if (hasData) {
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

    // Set default academic year to current one if available
    useEffect(() => {
        if (academicYears.length > 0 && !data.academic_year_id) {
            const currentAcademicYear = getCurrentAcademicYear();
            if (currentAcademicYear) {
                setData("academic_year_id", currentAcademicYear.id.toString());
            }
        }
    }, [academicYears]);

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Create Class</h2>
                    <Button variant="outline" asChild>
                        <a href={route("school-admin.academics.index")}>
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Classes
                        </a>
                    </Button>
                </div>
            }
        >
            <Head title="Create Class" />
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

                                {/* UPDATED: Academic Year Dropdown */}
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="academic_year_id"
                                        className="text-sm flex items-center"
                                    >
                                        <Calendar className="w-4 h-4 mr-2" />
                                        Academic Year *
                                    </Label>
                                    <Select
                                        value={data.academic_year_id}
                                        onValueChange={(value) =>
                                            setData("academic_year_id", value)
                                        }
                                    >
                                        <SelectTrigger
                                            className={
                                                errors.academic_year_id
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                        >
                                            <SelectValue placeholder="Select Academic Year" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {academicYears.length === 0 ? (
                                                <SelectItem value="" disabled>
                                                    No academic years available.
                                                    Please create one first.
                                                </SelectItem>
                                            ) : (
                                                academicYears.map(
                                                    (academicYear) => (
                                                        <SelectItem
                                                            key={
                                                                academicYear.id
                                                            }
                                                            value={academicYear.id.toString()}
                                                        >
                                                            <div className="flex items-center justify-between w-full">
                                                                <span>
                                                                    {formatAcademicYearDisplay(
                                                                        academicYear
                                                                    )}
                                                                </span>
                                                                {academicYear.is_current && (
                                                                    <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                                                                )}
                                                            </div>
                                                        </SelectItem>
                                                    )
                                                )
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.academic_year_id && (
                                        <p className="text-sm text-destructive">
                                            {errors.academic_year_id}
                                        </p>
                                    )}
                                    {academicYears.length === 0 && (
                                        <p className="text-sm text-destructive">
                                            No academic years found. Please
                                            create an academic year first.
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
                                        <span>Teachers</span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addTeacher}
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {data.teachers.length === 0 ? (
                                    <div className="text-center py-4 text-muted-foreground">
                                        <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                        <p className="text-sm">
                                            No teachers added
                                        </p>
                                    </div>
                                ) : (
                                    data.teachers.map((teacher, index) => (
                                        <div
                                            key={index}
                                            className="space-y-3 p-3 border rounded-lg"
                                        >
                                            <div className="space-y-2">
                                                <Label className="text-sm">
                                                    Teacher *
                                                </Label>
                                                <Select
                                                    value={teacher.teacher_id}
                                                    onValueChange={(value) =>
                                                        updateTeacher(
                                                            index,
                                                            "teacher_id",
                                                            value
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select teacher" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {teachers.map(
                                                            (teacherItem) => (
                                                                <SelectItem
                                                                    key={
                                                                        teacherItem.id
                                                                    }
                                                                    value={teacherItem.id.toString()}
                                                                >
                                                                    {
                                                                        teacherItem.first_name
                                                                    }{" "}
                                                                    {
                                                                        teacherItem.last_name
                                                                    }
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                {errors[
                                                    `teachers.${index}.teacher_id`
                                                ] && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors[
                                                                `teachers.${index}.teacher_id`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-sm">
                                                    Role *
                                                </Label>
                                                <Select
                                                    value={teacher.role}
                                                    onValueChange={(value) =>
                                                        updateTeacher(
                                                            index,
                                                            "role",
                                                            value
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select role" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="homeroom">
                                                            Homeroom
                                                        </SelectItem>
                                                        <SelectItem value="assistant">
                                                            Assistant
                                                        </SelectItem>
                                                        <SelectItem value="subject_teacher">
                                                            Subject Teacher
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                {errors[
                                                    `teachers.${index}.role`
                                                ] && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors[
                                                                `teachers.${index}.role`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            {teacher.role ===
                                                "subject_teacher" && (
                                                <div className="space-y-2">
                                                    <Label className="text-sm">
                                                        Subject *
                                                    </Label>
                                                    <Select
                                                        value={
                                                            teacher.subject_id
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            updateTeacher(
                                                                index,
                                                                "subject_id",
                                                                value
                                                            )
                                                        }
                                                        disabled={
                                                            !teacher.teacher_id ||
                                                            isSubjectLoading(
                                                                teacher.teacher_id
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue
                                                                placeholder={
                                                                    isSubjectLoading(
                                                                        teacher.teacher_id
                                                                    )
                                                                        ? "Loading subjects..."
                                                                        : teacher.teacher_id
                                                                        ? "Select subject"
                                                                        : "Select teacher first"
                                                                }
                                                            />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {teacher.teacher_id &&
                                                                getSubjectsForTeacher(
                                                                    teacher.teacher_id
                                                                ).map(
                                                                    (
                                                                        subjectItem
                                                                    ) => (
                                                                        <SelectItem
                                                                            key={
                                                                                subjectItem.id
                                                                            }
                                                                            value={subjectItem.id.toString()}
                                                                        >
                                                                            {
                                                                                subjectItem.name
                                                                            }
                                                                        </SelectItem>
                                                                    )
                                                                )}
                                                        </SelectContent>
                                                    </Select>
                                                    {isSubjectLoading(
                                                        teacher.teacher_id
                                                    ) && (
                                                        <p className="text-xs text-muted-foreground">
                                                            Loading available
                                                            subjects...
                                                        </p>
                                                    )}
                                                    {errors[
                                                        `teachers.${index}.subject_id`
                                                    ] && (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                errors[
                                                                    `teachers.${index}.subject_id`
                                                                ]
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    removeTeacher(index)
                                                }
                                                className="w-full"
                                            >
                                                <X className="w-4 h-4 mr-2" />
                                                Remove
                                            </Button>
                                        </div>
                                    ))
                                )}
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
                        disabled={
                            processing ||
                            duplicateWarning ||
                            !data.academic_year_id
                        }
                    >
                        {processing ? "Creating..." : "Create Class"}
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
