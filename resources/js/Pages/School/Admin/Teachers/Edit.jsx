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
    Save,
    Plus,
    BookOpen,
    Trash2,
} from "lucide-react";

export default function Edit({
    teacher,
    teacherSubjectIds,
    employmentTypes,
    qualifications,
    statusOptions,
    subjects,
    proficiencyLevels,
    errors: propErrors,
}) {
    const { data, setData, errors, put, processing } = useForm({
        // Teacher user fields
        first_name: teacher.user?.first_name || "",
        last_name: teacher.user?.last_name || "",
        email: teacher.user?.email || "",
        phone: teacher.user?.phone || "",
        gender: teacher.user?.gender || "",
        address: teacher.user?.address || "",
        profile_img: null,

        // Teacher specific fields
        employee_id: teacher.employee_id || "",
        qualification: teacher.qualification || "",
        specialization: teacher.specialization || "",
        years_of_experience: teacher.years_of_experience?.toString() || "0",
        joining_date: teacher.joining_date
            ? new Date(teacher.joining_date).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
        employment_type: teacher.employment_type || "",
        salary: teacher.salary?.toString() || "",
        status: teacher.status || "active",
        notes: teacher.notes || "",

        // Subjects data structure
        subjects: teacher.subjects
            ? teacher.subjects.map((subject) => ({
                  subject_id: subject.id,
                  name: subject.name,
                  code: subject.code,
                  proficiency_level:
                      subject.pivot?.proficiency_level || "intermediate",
                  years_experience:
                      subject.pivot?.years_experience ||
                      teacher.years_of_experience ||
                      0,
                  is_existing: true,
              }))
            : [],
    });

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const [imagePreview, setImagePreview] = useState(
        teacher.user?.profile_img || null
    );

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
            // Validate file type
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

            // Validate file size (max 5MB)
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

            // Create preview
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
            (subj) => subj.subject_id === subjectId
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

        // Check if any data has actually changed
        const originalData = {
            first_name: teacher.user?.first_name || "",
            last_name: teacher.user?.last_name || "",
            email: teacher.user?.email || "",
            phone: teacher.user?.phone || "",
            gender: teacher.user?.gender || "",
            address: teacher.user?.address || "",
            employee_id: teacher.employee_id || "",
            qualification: teacher.qualification || "",
            specialization: teacher.specialization || "",
            years_of_experience: teacher.years_of_experience?.toString() || "0",
            joining_date: teacher.joining_date
                ? new Date(teacher.joining_date).toISOString().split("T")[0]
                : new Date().toISOString().split("T")[0],
            employment_type: teacher.employment_type || "",
            salary: teacher.salary?.toString() || "",
            status: teacher.status || "active",
            notes: teacher.notes || "",
        };

        const hasChanges =
            Object.keys(originalData).some(
                (key) => data[key] !== originalData[key]
            ) ||
            data.profile_img !== null ||
            data.subjects.length !== teacher.subjects?.length;

        if (!hasChanges) {
            showConfirmation({
                title: "No Changes Made",
                message:
                    "You haven't made any changes to the teacher information.",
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
            title: "Update Teacher",
            message: `Are you sure you want to update ${data.first_name} ${data.last_name}'s information?`,
            variant: "default",
            confirmText: "Update Teacher",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));

                // Use POST with method spoofing for file upload
                router.post(
                    route("school-admin.teachers.update", teacher.id),
                    {
                        _method: "put",
                        ...data,
                    },
                    {
                        onSuccess: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                open: false,
                                isLoading: false,
                            }));
                        },
                        onError: (errors) => {
                            setDialogState((prev) => ({
                                ...prev,
                                isLoading: false,
                            }));
                            console.log("Form errors:", errors);
                        },
                        onFinish: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                isLoading: false,
                            }));
                        },
                    }
                );
            },
        });
    };

    const handleCancel = () => {
        const originalData = {
            first_name: teacher.user?.first_name || "",
            last_name: teacher.user?.last_name || "",
            email: teacher.user?.email || "",
            phone: teacher.user?.phone || "",
            gender: teacher.user?.gender || "",
            address: teacher.user?.address || "",
            employee_id: teacher.employee_id || "",
            qualification: teacher.qualification || "",
            specialization: teacher.specialization || "",
            years_of_experience: teacher.years_of_experience?.toString() || "0",
            joining_date: teacher.joining_date
                ? new Date(teacher.joining_date).toISOString().split("T")[0]
                : new Date().toISOString().split("T")[0],
            employment_type: teacher.employment_type || "",
            salary: teacher.salary?.toString() || "",
            status: teacher.status || "active",
            notes: teacher.notes || "",
        };

        const hasChanges =
            Object.keys(originalData).some(
                (key) => data[key] !== originalData[key]
            ) ||
            data.profile_img !== null ||
            data.subjects.length !== teacher.subjects?.length;

        if (hasChanges) {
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

    const getImageUrl = (preview, existingPath) => {
        if (preview && typeof preview === "string") {
            if (preview.startsWith("data:")) {
                return preview;
            }
            return `/storage/${preview}`;
        }
        if (existingPath) {
            return `/storage/${existingPath}`;
        }
        return null;
    };

    const teacherName = teacher.user
        ? `${teacher.user.first_name} ${teacher.user.last_name}`
        : "Teacher";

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
                            Edit Teacher
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Update teacher information for {teacherName}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Edit Teacher - ${teacherName}`} />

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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Profile Image Upload */}
                            <div className="space-y-2">
                                <Label>Profile Image</Label>
                                <div className="flex items-center space-x-4">
                                    <div className="relative">
                                        <div className="w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50 overflow-hidden">
                                            {getImageUrl(
                                                imagePreview,
                                                teacher.user?.profile_img
                                            ) ? (
                                                <>
                                                    <img
                                                        src={getImageUrl(
                                                            imagePreview,
                                                            teacher.user
                                                                ?.profile_img
                                                        )}
                                                        alt="Teacher preview"
                                                        className="w-full h-full rounded-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={removeImage}
                                                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </>
                                            ) : (
                                                <Camera className="w-8 h-8 text-muted-foreground" />
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <Input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={triggerFileInput}
                                        >
                                            <Upload className="w-4 h-4 mr-2" />
                                            {getImageUrl(
                                                imagePreview,
                                                teacher.user?.profile_img
                                            )
                                                ? "Change Photo"
                                                : "Upload Photo"}
                                        </Button>
                                        <p className="text-xs text-muted-foreground">
                                            JPEG, PNG, GIF. Max 5MB.
                                        </p>
                                        {teacher.user?.profile_img &&
                                            !data.profile_img && (
                                                <p className="text-xs text-muted-foreground">
                                                    Current image will be kept
                                                    if no new image is selected.
                                                </p>
                                            )}
                                    </div>
                                </div>
                                {errors.profile_img && (
                                    <p className="text-sm text-destructive">
                                        {errors.profile_img}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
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
                                            setData("last_name", e.target.value)
                                        }
                                    />
                                    {errors.last_name && (
                                        <p className="text-sm text-destructive">
                                            {errors.last_name}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData("email", e.target.value)
                                    }
                                />
                                {errors.email && (
                                    <p className="text-sm text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData("phone", e.target.value)
                                        }
                                        placeholder="Optional"
                                    />
                                    {errors.phone && (
                                        <p className="text-sm text-destructive">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="gender">Gender *</Label>
                                    <Select
                                        value={data.gender}
                                        onValueChange={(value) =>
                                            setData("gender", value)
                                        }
                                    >
                                        <SelectTrigger>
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
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <Textarea
                                    id="address"
                                    value={data.address}
                                    onChange={(e) =>
                                        setData("address", e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Optional"
                                />
                                {errors.address && (
                                    <p className="text-sm text-destructive">
                                        {errors.address}
                                    </p>
                                )}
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
                            <div className="space-y-2">
                                <Label htmlFor="employee_id">
                                    Employee ID *
                                </Label>
                                <Input
                                    id="employee_id"
                                    value={data.employee_id}
                                    onChange={(e) =>
                                        setData("employee_id", e.target.value)
                                    }
                                />
                                {errors.employee_id && (
                                    <p className="text-sm text-destructive">
                                        {errors.employee_id}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="qualification">
                                        Qualification *
                                    </Label>
                                    <Select
                                        value={data.qualification}
                                        onValueChange={(value) =>
                                            setData("qualification", value)
                                        }
                                    >
                                        <SelectTrigger>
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
                                    />
                                    {errors.specialization && (
                                        <p className="text-sm text-destructive">
                                            {errors.specialization}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="years_of_experience">
                                        Years of Experience *
                                    </Label>
                                    <Input
                                        id="years_of_experience"
                                        type="number"
                                        min="0"
                                        max="50"
                                        value={data.years_of_experience}
                                        onChange={(e) =>
                                            setData(
                                                "years_of_experience",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter years of experience"
                                    />
                                    {errors.years_of_experience && (
                                        <p className="text-sm text-destructive">
                                            {errors.years_of_experience}
                                        </p>
                                    )}
                                </div>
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
                                    />
                                    {errors.joining_date && (
                                        <p className="text-sm text-destructive">
                                            {errors.joining_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="employment_type">
                                        Employment Type *
                                    </Label>
                                    <Select
                                        value={data.employment_type}
                                        onValueChange={(value) =>
                                            setData("employment_type", value)
                                        }
                                    >
                                        <SelectTrigger>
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
                                <div className="space-y-2">
                                    <Label htmlFor="salary">Salary</Label>
                                    <Input
                                        id="salary"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.salary}
                                        onChange={(e) =>
                                            setData("salary", e.target.value)
                                        }
                                        placeholder="Enter salary amount"
                                    />
                                    {errors.salary && (
                                        <p className="text-sm text-destructive">
                                            {errors.salary}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) =>
                                        setData("status", value)
                                    }
                                >
                                    <SelectTrigger>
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
                        </CardContent>
                    </Card>

                    {/* Subjects Taught */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Subjects Taught
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Existing Subjects */}
                            {subjects && subjects.length > 0 && (
                                <div className="space-y-2">
                                    <Label>
                                        Select from existing subjects:
                                    </Label>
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

                            {/* Subject Details for Selected Subjects */}
                            {data.subjects.filter((subj) => subj.is_existing)
                                .length > 0 && (
                                <div className="space-y-3">
                                    <Label>Subject Details:</Label>
                                    {data.subjects
                                        .filter((subj) => subj.is_existing)
                                        .map((subject, index) => {
                                            const originalIndex =
                                                data.subjects.findIndex(
                                                    (s) =>
                                                        s.subject_id ===
                                                        subject.subject_id
                                                );
                                            const subjectInfo = subjects.find(
                                                (s) =>
                                                    s.id === subject.subject_id
                                            );
                                            return (
                                                <div
                                                    key={subject.subject_id}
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
                                                                Years Experience
                                                                in this Subject
                                                                *
                                                            </Label>
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                value={
                                                                    subject.years_experience
                                                                }
                                                                onChange={(e) =>
                                                                    updateSubjectField(
                                                                        originalIndex,
                                                                        "years_experience",
                                                                        parseInt(
                                                                            e
                                                                                .target
                                                                                .value
                                                                        ) || 0
                                                                    )
                                                                }
                                                                className="text-sm h-8"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                </div>
                            )}

                            {/* Add New Subject */}
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowNewSubjectForm(true)}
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
                                                    value={newSubjectTemp.name}
                                                    onChange={(e) =>
                                                        setNewSubjectTemp(
                                                            (prev) => ({
                                                                ...prev,
                                                                name: e.target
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
                                                    value={newSubjectTemp.code}
                                                    onChange={(e) =>
                                                        setNewSubjectTemp(
                                                            (prev) => ({
                                                                ...prev,
                                                                code: e.target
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
                                                                e.target.value,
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
                                                    onValueChange={(value) =>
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
                                                                    key={value}
                                                                    value={
                                                                        value
                                                                    }
                                                                >
                                                                    {label}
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
                                                    Years Experience in this
                                                    Subject *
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
                                                                        e.target
                                                                            .value
                                                                    ) || 0,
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
                                                onClick={handleAddNewSubject}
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

                            {/* New Subjects List */}
                            {data.subjects.filter((subj) => subj.is_new)
                                .length > 0 && (
                                <div className="space-y-2">
                                    <Label>New subjects to be created:</Label>
                                    <div className="space-y-2">
                                        {data.subjects
                                            .filter((subj) => subj.is_new)
                                            .map((subject, index) => {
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
                                                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                                                    >
                                                        <div>
                                                            <p className="font-medium text-sm">
                                                                {subject.name}{" "}
                                                                {subject.code &&
                                                                    `(${subject.code})`}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                Proficiency:{" "}
                                                                {
                                                                    proficiencyLevels[
                                                                        subject
                                                                            .proficiency_level
                                                                    ]
                                                                }
                                                                , Experience:{" "}
                                                                {
                                                                    subject.years_experience
                                                                }{" "}
                                                                years
                                                                {subject.description &&
                                                                    `, ${subject.description}`}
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
                                                );
                                            })}
                                    </div>
                                </div>
                            )}

                            {errors.subjects && (
                                <p className="text-sm text-destructive">
                                    {errors.subjects}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Additional Notes */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Additional Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Label htmlFor="notes">Notes (Optional)</Label>
                                <Textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) =>
                                        setData("notes", e.target.value)
                                    }
                                    placeholder="Enter any additional notes about this teacher..."
                                    rows={4}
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

                {/* Form Actions */}
                <div className="mt-6 flex justify-end space-x-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? (
                            <>
                                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                                Updating...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Update Teacher
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </SchoolAdminLayout>
    );
}
