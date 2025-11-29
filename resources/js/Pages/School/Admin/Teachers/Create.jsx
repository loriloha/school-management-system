import { Head, useForm, router } from "@inertiajs/react";
import { useState, useRef } from "react";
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
import { Badge } from "@/Components/UI/badge";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    ArrowLeft,
    User,
    GraduationCap,
    Briefcase,
    AlertTriangle,
    Upload,
    Camera,
    X,
    Plus,
    BookOpen,
    Trash2,
} from "lucide-react";

export default function Create({
    employmentTypes,
    qualifications,
    statusOptions,
    subjects,
    proficiencyLevels,
}) {
    const { data, setData, errors, post, processing } = useForm({
        // Teacher user fields
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        gender: "",
        address: "",
        profile_img: null,

        // Teacher specific fields
        employee_id: "",
        qualification: "",
        specialization: "",
        years_of_experience: 0,
        joining_date: new Date().toISOString().split("T")[0],
        employment_type: "",
        salary: "",
        status: "active",
        notes: "",

        // Subjects data structure - Updated to handle both existing and new subjects
        subjects: [], // Array of objects with subject details
    });

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [showNewSubjectForm, setShowNewSubjectForm] = useState(false);
    const [newSubjectTemp, setNewSubjectTemp] = useState({
        name: "",
        code: "",
        description: "",
        proficiency_level: "intermediate",
        subject_years_experience: 0,
    });
    const fileInputRef = useRef(null);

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

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith("image/")) {
                showConfirmation({
                    title: "Invalid File Type",
                    message:
                        "Please select a valid image file (JPEG, PNG, GIF, etc.)",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showConfirmation({
                    title: "File Too Large",
                    message: "Please select an image smaller than 5MB",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }

            setData("profile_img", file);

            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setData("profile_img", null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleSubjectToggle = (subjectId) => {
        const currentSubjects = [...data.subjects];
        const existingIndex = currentSubjects.findIndex(
            (subj) => subj.subject_id === subjectId && subj.is_existing
        );

        if (existingIndex > -1) {
            // Remove existing subject
            currentSubjects.splice(existingIndex, 1);
        } else {
            // Add existing subject with default values
            const subjectInfo = subjects.find((s) => s.id === subjectId);
            currentSubjects.push({
                subject_id: subjectId,
                name: subjectInfo.name,
                code: subjectInfo.code,
                proficiency_level: "intermediate",
                years_experience: data.years_of_experience || 0,
                is_existing: true,
            });
        }

        setData("subjects", currentSubjects);
    };

    const handleAddNewSubject = () => {
        if (newSubjectTemp.name.trim()) {
            const updatedSubjects = [
                ...data.subjects,
                {
                    ...newSubjectTemp,
                    is_new: true,
                    years_experience: newSubjectTemp.subject_years_experience,
                },
            ];
            setData("subjects", updatedSubjects);
            setNewSubjectTemp({
                name: "",
                code: "",
                description: "",
                proficiency_level: "intermediate",
                subject_years_experience: 0,
            });
            setShowNewSubjectForm(false);
        }
    };

    const handleRemoveSubject = (index) => {
        const updatedSubjects = [...data.subjects];
        updatedSubjects.splice(index, 1);
        setData("subjects", updatedSubjects);
    };

    const updateSubjectField = (index, field, value) => {
        const updatedSubjects = [...data.subjects];
        updatedSubjects[index] = {
            ...updatedSubjects[index],
            [field]: value,
        };
        setData("subjects", updatedSubjects);
    };

    const isSubjectSelected = (subjectId) => {
        return data.subjects.some(
            (subj) => subj.subject_id === subjectId && subj.is_existing
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const requiredFields = [
            "first_name",
            "last_name",
            "email",
            "gender",
            "employee_id",
            "qualification",
            "specialization",
            "years_of_experience",
            "joining_date",
            "employment_type",
            "status",
        ];

        const missingFields = requiredFields.filter((field) => {
            const value = data[field];

            if (field === "years_of_experience") {
                return value === "" || value === null || value === undefined;
            }

            if (typeof value === "string") {
                return value.trim() === "";
            }

            return !value;
        });

        if (missingFields.length > 0) {
            showConfirmation({
                title: "Missing Information",
                message: `Please fill in all required fields before creating the teacher. Missing: ${missingFields
                    .map((field) => field.replace(/_/g, " "))
                    .join(", ")}`,
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showConfirmation({
                title: "Invalid Email",
                message: "Please enter a valid email address",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        if (data.phone && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(data.phone)) {
            showConfirmation({
                title: "Invalid Phone Number",
                message: "Please enter a valid phone number",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        // Validate that at least one subject is selected
        if (data.subjects.length === 0) {
            showConfirmation({
                title: "No Subjects Selected",
                message:
                    "Please select at least one subject that the teacher will teach.",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        // Validate that all subjects have required fields
        const invalidSubjects = data.subjects.filter((subj) => {
            return (
                !subj.proficiency_level ||
                subj.years_experience === undefined ||
                subj.years_experience === ""
            );
        });

        if (invalidSubjects.length > 0) {
            showConfirmation({
                title: "Incomplete Subject Information",
                message:
                    "Please ensure all selected subjects have proficiency level and years of experience specified.",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        showConfirmation({
            title: "Create Teacher",
            message: `Are you sure you want to create a new teacher account for ${data.first_name} ${data.last_name}?`,
            variant: "default",
            confirmText: "Create Teacher",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));

                // Convert form data to FormData for file upload
                const formData = new FormData();

                // Append basic fields
                Object.keys(data).forEach((key) => {
                    if (key === "subjects") {
                        // Separate existing and new subjects for backend
                        const existingSubjects = data.subjects.filter(
                            (subj) => subj.is_existing
                        );
                        const newSubjects = data.subjects.filter(
                            (subj) => subj.is_new
                        );

                        // Send existing subjects as subject_ids with detailed data
                        if (existingSubjects.length > 0) {
                            formData.append(
                                "subject_ids",
                                JSON.stringify(
                                    existingSubjects.map((subj) => ({
                                        subject_id: subj.subject_id,
                                        proficiency_level:
                                            subj.proficiency_level,
                                        years_experience: subj.years_experience,
                                    }))
                                )
                            );
                        }

                        // Send new subjects as new_subjects
                        if (newSubjects.length > 0) {
                            formData.append(
                                "new_subjects",
                                JSON.stringify(
                                    newSubjects.map((subj) => ({
                                        name: subj.name,
                                        code: subj.code,
                                        description: subj.description,
                                        proficiency_level:
                                            subj.proficiency_level,
                                        subject_years_experience:
                                            subj.years_experience,
                                    }))
                                )
                            );
                        }
                    } else if (
                        key === "profile_img" &&
                        data[key] instanceof File
                    ) {
                        formData.append(key, data[key]);
                    } else if (data[key] !== null && data[key] !== undefined) {
                        formData.append(key, data[key]);
                    }
                });

                post(route("school-admin.teachers.store"), {
                    onSuccess: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            open: false,
                            isLoading: false,
                        }));
                    },
                    onError: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            isLoading: false,
                        }));
                    },
                    onFinish: () => {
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
            if (value === null) return false;
            if (value instanceof File) return true;
            if (Array.isArray(value)) return value.length > 0;
            return (
                value !== "" &&
                value !== 0 &&
                value !== new Date().toISOString().split("T")[0] &&
                value !== "active"
            );
        });

        if (hasData) {
            showConfirmation({
                title: "Discard Changes",
                message:
                    "You have unsaved changes. Are you sure you want to leave this page? All changes will be lost.",
                variant: "warning",
                confirmText: "Discard Changes",
                onConfirm: () => {
                    router.get(route("school-admin.teachers.index"));
                },
            });
        } else {
            router.get(route("school-admin.teachers.index"));
        }
    };

    // Get existing and new subjects separately for display
    const existingSubjects = data.subjects.filter((subj) => subj.is_existing);
    const newSubjects = data.subjects.filter((subj) => subj.is_new);

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" onClick={handleCancel}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Button>
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Add New Teacher
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Create a new teacher account
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Add New Teacher" />

            <ConfirmationDialog
                open={dialogState.open}
                onOpenChange={(open) =>
                    setDialogState((prev) => ({ ...prev, open }))
                }
                title={dialogState.title}
                message={dialogState.message}
                variant={dialogState.variant}
                confirmText={dialogState.confirmText}
                cancelText={dialogState.cancelText}
                onConfirm={dialogState.onConfirm}
                isLoading={dialogState.isLoading}
            />

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Personal Information */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Personal Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5" />
                                    Personal Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="first_name">
                                            First Name *
                                        </Label>
                                        <Input
                                            id="first_name"
                                            value={data.first_name}
                                            onChange={(e) =>
                                                setData(
                                                    "first_name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter first name"
                                            className={
                                                errors.first_name
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.first_name && (
                                            <p className="text-sm text-destructive">
                                                {errors.first_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="last_name">
                                            Last Name *
                                        </Label>
                                        <Input
                                            id="last_name"
                                            value={data.last_name}
                                            onChange={(e) =>
                                                setData(
                                                    "last_name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter last name"
                                            className={
                                                errors.last_name
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.last_name && (
                                            <p className="text-sm text-destructive">
                                                {errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">
                                            Email Address *
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData("email", e.target.value)
                                            }
                                            placeholder="Enter email address"
                                            className={
                                                errors.email
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.email && (
                                            <p className="text-sm text-destructive">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone">
                                            Phone Number
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData("phone", e.target.value)
                                            }
                                            placeholder="Enter phone number"
                                            className={
                                                errors.phone
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.phone && (
                                            <p className="text-sm text-destructive">
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="gender">Gender *</Label>
                                        <Select
                                            value={data.gender}
                                            onValueChange={(value) =>
                                                setData("gender", value)
                                            }
                                            disabled={processing}
                                        >
                                            <SelectTrigger
                                                className={
                                                    errors.gender
                                                        ? "border-destructive"
                                                        : ""
                                                }
                                            >
                                                <SelectValue placeholder="Select gender" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="male">
                                                    Male
                                                </SelectItem>
                                                <SelectItem value="female">
                                                    Female
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.gender && (
                                            <p className="text-sm text-destructive">
                                                {errors.gender}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="address">Address</Label>
                                        <Input
                                            id="address"
                                            value={data.address}
                                            onChange={(e) =>
                                                setData(
                                                    "address",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter address"
                                            className={
                                                errors.address
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.address && (
                                            <p className="text-sm text-destructive">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Professional Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <GraduationCap className="w-5 h-5" />
                                    Professional Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="employee_id">
                                            Employee ID *
                                        </Label>
                                        <Input
                                            id="employee_id"
                                            value={data.employee_id}
                                            onChange={(e) =>
                                                setData(
                                                    "employee_id",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter employee ID"
                                            className={
                                                errors.employee_id
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.employee_id && (
                                            <p className="text-sm text-destructive">
                                                {errors.employee_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="qualification">
                                            Qualification *
                                        </Label>
                                        <Select
                                            value={data.qualification}
                                            onValueChange={(value) =>
                                                setData("qualification", value)
                                            }
                                            disabled={processing}
                                        >
                                            <SelectTrigger
                                                className={
                                                    errors.qualification
                                                        ? "border-destructive"
                                                        : ""
                                                }
                                            >
                                                <SelectValue placeholder="Select qualification" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(
                                                    qualifications || {}
                                                ).map(([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.qualification && (
                                            <p className="text-sm text-destructive">
                                                {errors.qualification}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="specialization">
                                            Specialization *
                                        </Label>
                                        <Input
                                            id="specialization"
                                            value={data.specialization}
                                            onChange={(e) =>
                                                setData(
                                                    "specialization",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="e.g., Mathematics, Science, English"
                                            className={
                                                errors.specialization
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.specialization && (
                                            <p className="text-sm text-destructive">
                                                {errors.specialization}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="years_of_experience">
                                            Years of Experience *
                                        </Label>
                                        <Input
                                            id="years_of_experience"
                                            type="number"
                                            min="0"
                                            value={data.years_of_experience}
                                            onChange={(e) =>
                                                setData(
                                                    "years_of_experience",
                                                    parseInt(e.target.value) ||
                                                        0
                                                )
                                            }
                                            placeholder="Enter years of experience"
                                            className={
                                                errors.years_of_experience
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.years_of_experience && (
                                            <p className="text-sm text-destructive">
                                                {errors.years_of_experience}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Subjects Taught Section */}
                                <div className="space-y-4">
                                    <Label>Subjects Taught *</Label>

                                    {/* Existing Subjects */}
                                    {subjects && subjects.length > 0 && (
                                        <div className="space-y-2">
                                            <p className="text-sm text-muted-foreground">
                                                Select from existing subjects:
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {subjects.map((subject) => (
                                                    <Badge
                                                        key={subject.id}
                                                        variant={
                                                            isSubjectSelected(
                                                                subject.id
                                                            )
                                                                ? "default"
                                                                : "outline"
                                                        }
                                                        className="cursor-pointer px-3 py-1"
                                                        onClick={() =>
                                                            handleSubjectToggle(
                                                                subject.id
                                                            )
                                                        }
                                                    >
                                                        {subject.name}{" "}
                                                        {subject.code &&
                                                            `(${subject.code})`}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Subject Details for Selected Existing Subjects */}
                                    {existingSubjects.length > 0 && (
                                        <div className="space-y-3">
                                            <p className="text-sm font-medium">
                                                Subject Details:
                                            </p>
                                            {existingSubjects.map(
                                                (subject, index) => {
                                                    const originalIndex =
                                                        data.subjects.findIndex(
                                                            (s) =>
                                                                s.subject_id ===
                                                                subject.subject_id
                                                        );
                                                    const subjectInfo =
                                                        subjects.find(
                                                            (s) =>
                                                                s.id ===
                                                                subject.subject_id
                                                        );
                                                    return (
                                                        <div
                                                            key={
                                                                subject.subject_id
                                                            }
                                                            className="p-3 border rounded-lg space-y-2"
                                                        >
                                                            <div className="flex justify-between items-start">
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {
                                                                            subjectInfo?.name
                                                                        }{" "}
                                                                        {subjectInfo?.code &&
                                                                            `(${subjectInfo.code})`}
                                                                    </p>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveSubject(
                                                                            originalIndex
                                                                        )
                                                                    }
                                                                    className="text-destructive hover:text-destructive/80"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                <div className="space-y-1">
                                                                    <Label className="text-xs">
                                                                        Proficiency
                                                                        Level *
                                                                    </Label>
                                                                    <Select
                                                                        value={
                                                                            subject.proficiency_level
                                                                        }
                                                                        onValueChange={(
                                                                            value
                                                                        ) =>
                                                                            updateSubjectField(
                                                                                originalIndex,
                                                                                "proficiency_level",
                                                                                value
                                                                            )
                                                                        }
                                                                    >
                                                                        <SelectTrigger className="text-sm h-8">
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {Object.entries(
                                                                                proficiencyLevels ||
                                                                                    {}
                                                                            ).map(
                                                                                ([
                                                                                    value,
                                                                                    label,
                                                                                ]) => (
                                                                                    <SelectItem
                                                                                        key={
                                                                                            value
                                                                                        }
                                                                                        value={
                                                                                            value
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            label
                                                                                        }
                                                                                    </SelectItem>
                                                                                )
                                                                            )}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-xs">
                                                                        Years
                                                                        Experience
                                                                        in this
                                                                        Subject
                                                                        *
                                                                    </Label>
                                                                    <Input
                                                                        type="number"
                                                                        min="0"
                                                                        value={
                                                                            subject.years_experience
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            updateSubjectField(
                                                                                originalIndex,
                                                                                "years_experience",
                                                                                parseInt(
                                                                                    e
                                                                                        .target
                                                                                        .value
                                                                                ) ||
                                                                                    0
                                                                            )
                                                                        }
                                                                        className="text-sm h-8"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )}

                                    {/* New Subjects List */}
                                    {newSubjects.length > 0 && (
                                        <div className="space-y-3">
                                            <p className="text-sm font-medium">
                                                New Subjects to be Created:
                                            </p>
                                            {newSubjects.map(
                                                (subject, index) => {
                                                    const originalIndex =
                                                        data.subjects.findIndex(
                                                            (s) =>
                                                                s.name ===
                                                                    subject.name &&
                                                                s.is_new
                                                        );
                                                    return (
                                                        <div
                                                            key={index}
                                                            className="p-3 border rounded-lg space-y-2"
                                                        >
                                                            <div className="flex justify-between items-start">
                                                                <div>
                                                                    <p className="font-medium">
                                                                        {
                                                                            subject.name
                                                                        }{" "}
                                                                        {subject.code &&
                                                                            `(${subject.code})`}
                                                                    </p>
                                                                    {subject.description && (
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {
                                                                                subject.description
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveSubject(
                                                                            originalIndex
                                                                        )
                                                                    }
                                                                    className="text-destructive hover:text-destructive/80"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                <div className="space-y-1">
                                                                    <Label className="text-xs">
                                                                        Proficiency
                                                                        Level *
                                                                    </Label>
                                                                    <Select
                                                                        value={
                                                                            subject.proficiency_level
                                                                        }
                                                                        onValueChange={(
                                                                            value
                                                                        ) =>
                                                                            updateSubjectField(
                                                                                originalIndex,
                                                                                "proficiency_level",
                                                                                value
                                                                            )
                                                                        }
                                                                    >
                                                                        <SelectTrigger className="text-sm h-8">
                                                                            <SelectValue />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {Object.entries(
                                                                                proficiencyLevels ||
                                                                                    {}
                                                                            ).map(
                                                                                ([
                                                                                    value,
                                                                                    label,
                                                                                ]) => (
                                                                                    <SelectItem
                                                                                        key={
                                                                                            value
                                                                                        }
                                                                                        value={
                                                                                            value
                                                                                        }
                                                                                    >
                                                                                        {
                                                                                            label
                                                                                        }
                                                                                    </SelectItem>
                                                                                )
                                                                            )}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-xs">
                                                                        Years
                                                                        Experience
                                                                        in this
                                                                        Subject
                                                                        *
                                                                    </Label>
                                                                    <Input
                                                                        type="number"
                                                                        min="0"
                                                                        value={
                                                                            subject.years_experience
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            updateSubjectField(
                                                                                originalIndex,
                                                                                "years_experience",
                                                                                parseInt(
                                                                                    e
                                                                                        .target
                                                                                        .value
                                                                                ) ||
                                                                                    0
                                                                            )
                                                                        }
                                                                        className="text-sm h-8"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )}

                                    {/* Add New Subject Button */}
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setShowNewSubjectForm(true)
                                            }
                                            disabled={processing}
                                        >
                                            <Plus className="w-4 h-4 mr-1" />
                                            Add New Subject
                                        </Button>
                                        <p className="text-sm text-muted-foreground">
                                            Can't find a subject? Add a new one.
                                        </p>
                                    </div>

                                    {/* New Subject Form */}
                                    {showNewSubjectForm && (
                                        <Card className="bg-muted/50">
                                            <CardContent className="p-4 space-y-4">
                                                <div className="flex items-center gap-2">
                                                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                                                    <span className="text-sm font-medium">
                                                        Add New Subject
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="new_subject_name"
                                                            className="text-xs"
                                                        >
                                                            Subject Name *
                                                        </Label>
                                                        <Input
                                                            id="new_subject_name"
                                                            value={
                                                                newSubjectTemp.name
                                                            }
                                                            onChange={(e) =>
                                                                setNewSubjectTemp(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        name: e
                                                                            .target
                                                                            .value,
                                                                    })
                                                                )
                                                            }
                                                            placeholder="Enter subject name"
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="new_subject_code"
                                                            className="text-xs"
                                                        >
                                                            Subject Code
                                                        </Label>
                                                        <Input
                                                            id="new_subject_code"
                                                            value={
                                                                newSubjectTemp.code
                                                            }
                                                            onChange={(e) =>
                                                                setNewSubjectTemp(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        code: e
                                                                            .target
                                                                            .value,
                                                                    })
                                                                )
                                                            }
                                                            placeholder="Enter subject code"
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label
                                                        htmlFor="new_subject_description"
                                                        className="text-xs"
                                                    >
                                                        Description
                                                    </Label>
                                                    <Textarea
                                                        id="new_subject_description"
                                                        value={
                                                            newSubjectTemp.description
                                                        }
                                                        onChange={(e) =>
                                                            setNewSubjectTemp(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    description:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            )
                                                        }
                                                        placeholder="Enter subject description"
                                                        rows={2}
                                                        className="text-sm"
                                                    />
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="new_subject_proficiency"
                                                            className="text-xs"
                                                        >
                                                            Proficiency Level *
                                                        </Label>
                                                        <Select
                                                            value={
                                                                newSubjectTemp.proficiency_level
                                                            }
                                                            onValueChange={(
                                                                value
                                                            ) =>
                                                                setNewSubjectTemp(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        proficiency_level:
                                                                            value,
                                                                    })
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger className="text-sm">
                                                                <SelectValue placeholder="Select proficiency" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {Object.entries(
                                                                    proficiencyLevels ||
                                                                        {}
                                                                ).map(
                                                                    ([
                                                                        value,
                                                                        label,
                                                                    ]) => (
                                                                        <SelectItem
                                                                            key={
                                                                                value
                                                                            }
                                                                            value={
                                                                                value
                                                                            }
                                                                        >
                                                                            {
                                                                                label
                                                                            }
                                                                        </SelectItem>
                                                                    )
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label
                                                            htmlFor="new_subject_experience"
                                                            className="text-xs"
                                                        >
                                                            Years Experience in
                                                            this Subject *
                                                        </Label>
                                                        <Input
                                                            id="new_subject_experience"
                                                            type="number"
                                                            min="0"
                                                            value={
                                                                newSubjectTemp.subject_years_experience
                                                            }
                                                            onChange={(e) =>
                                                                setNewSubjectTemp(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        subject_years_experience:
                                                                            parseInt(
                                                                                e
                                                                                    .target
                                                                                    .value
                                                                            ) ||
                                                                            0,
                                                                    })
                                                                )
                                                            }
                                                            placeholder="Years of experience"
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex gap-2">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={
                                                            handleAddNewSubject
                                                        }
                                                        disabled={
                                                            !newSubjectTemp.name.trim()
                                                        }
                                                    >
                                                        Add Subject
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setShowNewSubjectForm(
                                                                false
                                                            );
                                                            setNewSubjectTemp({
                                                                name: "",
                                                                code: "",
                                                                description: "",
                                                                proficiency_level:
                                                                    "intermediate",
                                                                subject_years_experience: 0,
                                                            });
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    {errors.subjects && (
                                        <p className="text-sm text-destructive">
                                            {errors.subjects}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Employment Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Briefcase className="w-5 h-5" />
                                    Employment Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="joining_date">
                                            Joining Date *
                                        </Label>
                                        <Input
                                            id="joining_date"
                                            type="date"
                                            value={data.joining_date}
                                            onChange={(e) =>
                                                setData(
                                                    "joining_date",
                                                    e.target.value
                                                )
                                            }
                                            className={
                                                errors.joining_date
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.joining_date && (
                                            <p className="text-sm text-destructive">
                                                {errors.joining_date}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="employment_type">
                                            Employment Type *
                                        </Label>
                                        <Select
                                            value={data.employment_type}
                                            onValueChange={(value) =>
                                                setData(
                                                    "employment_type",
                                                    value
                                                )
                                            }
                                            disabled={processing}
                                        >
                                            <SelectTrigger
                                                className={
                                                    errors.employment_type
                                                        ? "border-destructive"
                                                        : ""
                                                }
                                            >
                                                <SelectValue placeholder="Select employment type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(
                                                    employmentTypes || {}
                                                ).map(([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.employment_type && (
                                            <p className="text-sm text-destructive">
                                                {errors.employment_type}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="salary">Salary</Label>
                                        <Input
                                            id="salary"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={data.salary}
                                            onChange={(e) =>
                                                setData(
                                                    "salary",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter salary amount"
                                            className={
                                                errors.salary
                                                    ? "border-destructive"
                                                    : ""
                                            }
                                            disabled={processing}
                                        />
                                        {errors.salary && (
                                            <p className="text-sm text-destructive">
                                                {errors.salary}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status *</Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) =>
                                                setData("status", value)
                                            }
                                            disabled={processing}
                                        >
                                            <SelectTrigger
                                                className={
                                                    errors.status
                                                        ? "border-destructive"
                                                        : ""
                                                }
                                            >
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(
                                                    statusOptions || {}
                                                ).map(([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.status && (
                                            <p className="text-sm text-destructive">
                                                {errors.status}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <Textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) =>
                                            setData("notes", e.target.value)
                                        }
                                        placeholder="Enter any additional notes..."
                                        rows={3}
                                        className={
                                            errors.notes
                                                ? "border-destructive"
                                                : ""
                                        }
                                        disabled={processing}
                                    />
                                    {errors.notes && (
                                        <p className="text-sm text-destructive">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Profile Image and Actions */}
                    <div className="space-y-6">
                        {/* Profile Image */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Image</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-col items-center space-y-4">
                                    <div className="relative">
                                        {imagePreview ? (
                                            <div className="relative">
                                                <img
                                                    src={imagePreview}
                                                    alt="Profile preview"
                                                    className="w-32 h-32 rounded-full object-cover border-4 border-background shadow-lg"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow-lg hover:bg-destructive/90"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center border-4 border-background shadow-lg">
                                                <Camera className="w-8 h-8 text-muted-foreground" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col space-y-2 w-full">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            accept="image/*"
                                            className="hidden"
                                            disabled={processing}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={triggerFileInput}
                                            disabled={processing}
                                        >
                                            <Upload className="w-4 h-4 mr-2" />
                                            {imagePreview
                                                ? "Change Image"
                                                : "Upload Image"}
                                        </Button>
                                        {imagePreview && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={removeImage}
                                                disabled={processing}
                                            >
                                                Remove Image
                                            </Button>
                                        )}
                                    </div>

                                    <p className="text-xs text-muted-foreground text-center">
                                        Recommended: Square image, max 5MB. JPG,
                                        PNG, GIF.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="bg-muted/50 rounded-lg p-4">
                                    <div className="flex items-start space-x-2">
                                        <AlertTriangle className="w-4 h-4 text-muted-foreground mt-0.5" />
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium">
                                                Default Password
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                The teacher will receive a
                                                default password:{" "}
                                                <strong>password</strong>
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                They will be prompted to change
                                                it on first login.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col space-y-2">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full"
                                    >
                                        {processing
                                            ? "Creating Teacher..."
                                            : "Create Teacher"}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleCancel}
                                        disabled={processing}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </SchoolAdminLayout>
    );
}
