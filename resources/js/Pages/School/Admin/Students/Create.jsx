import { Head, useForm, router } from "@inertiajs/react";
import { useState, useRef, useEffect } from "react";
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
    User,
    GraduationCap,
    Users,
    Shield,
    Upload,
    Camera,
    X,
    Plus,
    Search,
} from "lucide-react";

export default function Create({
    classes,
    gradeLevels,
    existingGuardians = [],
}) {
    const { data, setData, errors, post, processing } = useForm({
        // Student fields
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        gender: "",
        address: "",
        profile_img: null,

        // Student specific fields
        admission_number: "",
        birth_date: "",
        grade_level: "",
        section: "",
        health_info: "",
        emergency_contact: "",
        blood_group: "",
        enrollment_date: new Date().toISOString().split("T")[0],

        // Guardian selection
        selected_guardian_id: "",
        relationship_to_student: "",

        // New guardian fields (only used when adding new guardian)
        guardian_first_name: "",
        guardian_last_name: "",
        guardian_email: "",
        guardian_phone: "",
        guardian_gender: "",
        guardian_address: "",
        guardian_occupation: "",
        guardian_profile_img: null,
    });

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const [studentPreview, setStudentPreview] = useState(null);
    const [guardianPreview, setGuardianPreview] = useState(null);
    const [showGuardianForm, setShowGuardianForm] = useState(false);
    const [guardianSearch, setGuardianSearch] = useState("");

    const studentFileInputRef = useRef(null);
    const guardianFileInputRef = useRef(null);

    // Filter guardians based on search
    const filteredGuardians = existingGuardians.filter((guardian) => {
        const searchTerm = guardianSearch.toLowerCase();
        const fullName =
            `${guardian.user.first_name} ${guardian.user.last_name}`.toLowerCase();
        const email = guardian.user.email.toLowerCase();

        return (
            fullName.includes(searchTerm) ||
            email.includes(searchTerm) ||
            guardian.user.phone?.includes(searchTerm)
        );
    });

    // Process classes data to get unique grade levels and their sections
    const getGradeLevelsWithSections = () => {
        if (!classes || !Array.isArray(classes)) return {};

        const gradeLevelsMap = {};

        classes.forEach((classItem) => {
            if (classItem.name && classItem.section) {
                const gradeMatch = classItem.name.match(/Grade\s+(\d+)/i);
                if (gradeMatch) {
                    const gradeLevel = parseInt(gradeMatch[1]);
                    const section = classItem.section.trim();

                    if (!gradeLevelsMap[gradeLevel]) {
                        gradeLevelsMap[gradeLevel] = new Set();
                    }
                    gradeLevelsMap[gradeLevel].add(section);
                }
            }
        });

        Object.keys(gradeLevelsMap).forEach((gradeLevel) => {
            gradeLevelsMap[gradeLevel] = Array.from(gradeLevelsMap[gradeLevel]);
        });

        return gradeLevelsMap;
    };

    const gradeLevelsWithSections = getGradeLevelsWithSections();
    const availableGradeLevels = Object.keys(gradeLevelsWithSections)
        .map((grade) => parseInt(grade))
        .sort((a, b) => a - b);

    // Get sections for the selected grade level
    const getSectionsForSelectedGrade = () => {
        if (!data.grade_level || !gradeLevelsWithSections[data.grade_level]) {
            return [];
        }
        return gradeLevelsWithSections[data.grade_level];
    };

    // Handle guardian selection
    const handleGuardianSelect = (guardianId) => {
        setData("selected_guardian_id", guardianId);
        if (guardianId) {
            const selectedGuardian = existingGuardians.find(
                (g) => g.id.toString() === guardianId
            );
            if (selectedGuardian) {
                setData("relationship_to_student", "guardian"); // Default relationship
            }
        }
    };

    // Reset guardian form when switching to new guardian
    const handleAddNewGuardian = () => {
        setShowGuardianForm(true);
        setData("selected_guardian_id", "");
        setData("guardian_first_name", "");
        setData("guardian_last_name", "");
        setData("guardian_email", "");
        setData("guardian_phone", "");
        setData("guardian_gender", "");
        setData("guardian_address", "");
        setData("guardian_occupation", "");
        setData("guardian_profile_img", null);
        setGuardianPreview(null);
    };

    // Use existing guardian
    const handleUseExistingGuardian = () => {
        setShowGuardianForm(false);
        setData("selected_guardian_id", "");
        setData("relationship_to_student", "");
    };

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

    const handleStudentImageChange = (e) => {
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
                setStudentPreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGuardianImageChange = (e) => {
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

            setData("guardian_profile_img", file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setGuardianPreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeStudentImage = () => {
        setData("profile_img", null);
        setStudentPreview(null);
        if (studentFileInputRef.current) {
            studentFileInputRef.current.value = "";
        }
    };

    const removeGuardianImage = () => {
        setData("guardian_profile_img", null);
        setGuardianPreview(null);
        if (guardianFileInputRef.current) {
            guardianFileInputRef.current.value = "";
        }
    };

    const triggerStudentFileInput = () => {
        if (studentFileInputRef.current) {
            studentFileInputRef.current.click();
        }
    };

    const triggerGuardianFileInput = () => {
        if (guardianFileInputRef.current) {
            guardianFileInputRef.current.click();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate required fields
        const requiredStudentFields = [
            "first_name",
            "last_name",
            "email",
            "gender",
            "admission_number",
            "birth_date",
            "grade_level",
            "section",
            "enrollment_date",
        ];

        // Validate guardian fields based on selection
        let requiredGuardianFields = [];
        if (showGuardianForm) {
            requiredGuardianFields = [
                "guardian_first_name",
                "guardian_last_name",
                "guardian_email",
                "guardian_phone",
                "guardian_gender",
                "relationship_to_student",
            ];
        } else {
            requiredGuardianFields = [
                "selected_guardian_id",
                "relationship_to_student",
            ];
        }

        const missingFields = [
            ...requiredStudentFields,
            ...requiredGuardianFields,
        ].filter((field) => !data[field]);

        if (missingFields.length > 0) {
            showConfirmation({
                title: "Missing Information",
                message: `Please fill in all required fields before creating the student. Missing: ${missingFields
                    .map((field) => field.replace(/_/g, " "))
                    .join(", ")}`,
                variant: "warning",
                confirmText: "OK",
                onConfirm: () =>
                    setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        const studentName = `${data.first_name} ${data.last_name}`;
        const guardianName = showGuardianForm
            ? `${data.guardian_first_name} ${data.guardian_last_name}`
            : "Selected Guardian";

        showConfirmation({
            title: "Create Student & Guardian",
            message: `Are you sure you want to create a new student account for ${studentName}? This will ${
                showGuardianForm
                    ? "create a new guardian account for " + guardianName
                    : "link to the selected guardian"
            }.`,
            variant: "default",
            confirmText: "Create Student",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                post(route("school-admin.students.store"), {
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
            return (
                value !== "" && value !== new Date().toISOString().split("T")[0]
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
                    router.get(route("school-admin.students.index"));
                },
            });
        } else {
            router.get(route("school-admin.students.index"));
        }
    };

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
                            Add New Student & Guardian
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Create a new student account with guardian
                            information
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Add Student" />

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
                    {/* Student Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Student Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Student Profile Image */}
                            <div className="space-y-2">
                                <Label>Student Profile Image</Label>
                                <div className="flex items-center space-x-4">
                                    <div className="relative">
                                        <div className="w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50">
                                            {studentPreview ? (
                                                <>
                                                    <img
                                                        src={studentPreview}
                                                        alt="Student preview"
                                                        className="w-full h-full rounded-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={
                                                            removeStudentImage
                                                        }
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
                                            ref={studentFileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleStudentImageChange}
                                            className="hidden"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={triggerStudentFileInput}
                                        >
                                            <Upload className="w-4 h-4 mr-2" />
                                            Upload Photo
                                        </Button>
                                        <p className="text-xs text-muted-foreground">
                                            JPEG, PNG, GIF. Max 5MB.
                                        </p>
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
                                        placeholder="Enter first name"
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
                                        placeholder="Enter last name"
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
                                    placeholder="Enter email address"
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
                                        placeholder="Enter phone number"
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
                                    placeholder="Enter full address"
                                    rows={3}
                                />
                                {errors.address && (
                                    <p className="text-sm text-destructive">
                                        {errors.address}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Student Academic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="w-5 h-5" />
                                Academic Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="admission_number">
                                    Admission Number *
                                </Label>
                                <Input
                                    id="admission_number"
                                    value={data.admission_number}
                                    onChange={(e) =>
                                        setData(
                                            "admission_number",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Enter admission number"
                                />
                                {errors.admission_number && (
                                    <p className="text-sm text-destructive">
                                        {errors.admission_number}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="birth_date">
                                        Birth Date *
                                    </Label>
                                    <Input
                                        id="birth_date"
                                        type="date"
                                        value={data.birth_date}
                                        onChange={(e) =>
                                            setData(
                                                "birth_date",
                                                e.target.value
                                            )
                                        }
                                    />
                                    {errors.birth_date && (
                                        <p className="text-sm text-destructive">
                                            {errors.birth_date}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="enrollment_date">
                                        Enrollment Date *
                                    </Label>
                                    <Input
                                        id="enrollment_date"
                                        type="date"
                                        value={data.enrollment_date}
                                        onChange={(e) =>
                                            setData(
                                                "enrollment_date",
                                                e.target.value
                                            )
                                        }
                                    />
                                    {errors.enrollment_date && (
                                        <p className="text-sm text-destructive">
                                            {errors.enrollment_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="grade_level">
                                        Grade Level *
                                    </Label>
                                    <Select
                                        value={data.grade_level}
                                        onValueChange={(value) => {
                                            setData("grade_level", value);
                                            setData("section", "");
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select grade" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableGradeLevels.length > 0 ? (
                                                availableGradeLevels.map(
                                                    (gradeLevel) => (
                                                        <SelectItem
                                                            key={gradeLevel}
                                                            value={gradeLevel.toString()}
                                                        >
                                                            Grade {gradeLevel}
                                                        </SelectItem>
                                                    )
                                                )
                                            ) : (
                                                <SelectItem
                                                    value="no-classes"
                                                    disabled
                                                >
                                                    No classes available
                                                </SelectItem>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.grade_level && (
                                        <p className="text-sm text-destructive">
                                            {errors.grade_level}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="section">Section *</Label>
                                    <Select
                                        value={data.section}
                                        onValueChange={(value) =>
                                            setData("section", value)
                                        }
                                        disabled={!data.grade_level}
                                    >
                                        <SelectTrigger>
                                            <SelectValue
                                                placeholder={
                                                    data.grade_level
                                                        ? "Select section"
                                                        : "Select grade first"
                                                }
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {getSectionsForSelectedGrade()
                                                .length > 0 ? (
                                                getSectionsForSelectedGrade().map(
                                                    (section) => (
                                                        <SelectItem
                                                            key={section}
                                                            value={section}
                                                        >
                                                            Section {section}
                                                        </SelectItem>
                                                    )
                                                )
                                            ) : (
                                                <SelectItem
                                                    value="no-sections"
                                                    disabled
                                                >
                                                    No sections available
                                                </SelectItem>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.section && (
                                        <p className="text-sm text-destructive">
                                            {errors.section}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="blood_group">
                                        Blood Group
                                    </Label>
                                    <Input
                                        id="blood_group"
                                        value={data.blood_group}
                                        onChange={(e) =>
                                            setData(
                                                "blood_group",
                                                e.target.value
                                            )
                                        }
                                        placeholder="e.g., A+"
                                    />
                                    {errors.blood_group && (
                                        <p className="text-sm text-destructive">
                                            {errors.blood_group}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="emergency_contact">
                                        Emergency Contact
                                    </Label>
                                    <Input
                                        id="emergency_contact"
                                        value={data.emergency_contact}
                                        onChange={(e) =>
                                            setData(
                                                "emergency_contact",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Emergency contact number"
                                    />
                                    {errors.emergency_contact && (
                                        <p className="text-sm text-destructive">
                                            {errors.emergency_contact}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="health_info">
                                    Health Information
                                </Label>
                                <Textarea
                                    id="health_info"
                                    value={data.health_info}
                                    onChange={(e) =>
                                        setData("health_info", e.target.value)
                                    }
                                    placeholder="Any health conditions or allergies..."
                                    rows={3}
                                />
                                {errors.health_info && (
                                    <p className="text-sm text-destructive">
                                        {errors.health_info}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Guardian Information */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="w-5 h-5" />
                                Guardian Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {!showGuardianForm ? (
                                <div className="space-y-6">
                                    {/* Existing Guardian Selection */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-medium text-foreground">
                                                Select Existing Guardian
                                            </h4>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleAddNewGuardian}
                                            >
                                                <Plus className="w-4 h-4 mr-2" />
                                                Add New Guardian
                                            </Button>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="guardian_search">
                                                    Search Guardians
                                                </Label>
                                                <div className="relative">
                                                    <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                                                    <Input
                                                        id="guardian_search"
                                                        placeholder="Search by name, email, or phone..."
                                                        value={guardianSearch}
                                                        onChange={(e) =>
                                                            setGuardianSearch(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="pl-10"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="selected_guardian_id">
                                                    Select Guardian *
                                                </Label>
                                                <Select
                                                    value={
                                                        data.selected_guardian_id
                                                    }
                                                    onValueChange={
                                                        handleGuardianSelect
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a guardian" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {filteredGuardians.length >
                                                        0 ? (
                                                            filteredGuardians.map(
                                                                (guardian) => (
                                                                    <SelectItem
                                                                        key={
                                                                            guardian.id
                                                                        }
                                                                        value={guardian.id.toString()}
                                                                    >
                                                                        <div className="flex flex-col">
                                                                            <span className="font-medium">
                                                                                {
                                                                                    guardian
                                                                                        .user
                                                                                        .first_name
                                                                                }{" "}
                                                                                {
                                                                                    guardian
                                                                                        .user
                                                                                        .last_name
                                                                                }
                                                                            </span>
                                                                            <span className="text-sm text-muted-foreground">
                                                                                {
                                                                                    guardian
                                                                                        .user
                                                                                        .email
                                                                                }{" "}
                                                                                •{" "}
                                                                                {
                                                                                    guardian
                                                                                        .user
                                                                                        .phone
                                                                                }
                                                                            </span>
                                                                            {guardian.occupation && (
                                                                                <span className="text-xs text-muted-foreground">
                                                                                    {
                                                                                        guardian.occupation
                                                                                    }
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </SelectItem>
                                                                )
                                                            )
                                                        ) : (
                                                            <SelectItem
                                                                value="no-guardians"
                                                                disabled
                                                            >
                                                                No guardians
                                                                found
                                                            </SelectItem>
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                {errors.selected_guardian_id && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors.selected_guardian_id
                                                        }
                                                    </p>
                                                )}
                                            </div>

                                            {data.selected_guardian_id && (
                                                <div className="space-y-2">
                                                    <Label htmlFor="relationship_to_student">
                                                        Relationship to Student
                                                        *
                                                    </Label>
                                                    <Select
                                                        value={
                                                            data.relationship_to_student
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            setData(
                                                                "relationship_to_student",
                                                                value
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select relationship" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="father">
                                                                Father
                                                            </SelectItem>
                                                            <SelectItem value="mother">
                                                                Mother
                                                            </SelectItem>
                                                            <SelectItem value="guardian">
                                                                Guardian
                                                            </SelectItem>
                                                            <SelectItem value="grandfather">
                                                                Grandfather
                                                            </SelectItem>
                                                            <SelectItem value="grandmother">
                                                                Grandmother
                                                            </SelectItem>
                                                            <SelectItem value="uncle">
                                                                Uncle
                                                            </SelectItem>
                                                            <SelectItem value="aunt">
                                                                Aunt
                                                            </SelectItem>
                                                            <SelectItem value="sibling">
                                                                Sibling
                                                            </SelectItem>
                                                            <SelectItem value="other">
                                                                Other
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    {errors.relationship_to_student && (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                errors.relationship_to_student
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* New Guardian Form */}
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-medium text-foreground">
                                            Add New Guardian
                                        </h4>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleUseExistingGuardian}
                                        >
                                            Use Existing Guardian
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <h4 className="font-medium text-foreground flex items-center gap-2">
                                                <User className="w-4 h-4" />
                                                Personal Details
                                            </h4>

                                            {/* Guardian Profile Image */}
                                            <div className="space-y-2">
                                                <Label>
                                                    Guardian Profile Image
                                                </Label>
                                                <div className="flex items-center space-x-4">
                                                    <div className="relative">
                                                        <div className="w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50">
                                                            {guardianPreview ? (
                                                                <>
                                                                    <img
                                                                        src={
                                                                            guardianPreview
                                                                        }
                                                                        alt="Guardian preview"
                                                                        className="w-full h-full rounded-full object-cover"
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={
                                                                            removeGuardianImage
                                                                        }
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
                                                            ref={
                                                                guardianFileInputRef
                                                            }
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={
                                                                handleGuardianImageChange
                                                            }
                                                            className="hidden"
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={
                                                                triggerGuardianFileInput
                                                            }
                                                        >
                                                            <Upload className="w-4 h-4 mr-2" />
                                                            Upload Photo
                                                        </Button>
                                                        <p className="text-xs text-muted-foreground">
                                                            JPEG, PNG, GIF. Max
                                                            5MB.
                                                        </p>
                                                    </div>
                                                </div>
                                                {errors.guardian_profile_img && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors.guardian_profile_img
                                                        }
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="guardian_first_name">
                                                        First Name *
                                                    </Label>
                                                    <Input
                                                        id="guardian_first_name"
                                                        value={
                                                            data.guardian_first_name
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                "guardian_first_name",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Enter first name"
                                                    />
                                                    {errors.guardian_first_name && (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                errors.guardian_first_name
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="guardian_last_name">
                                                        Last Name *
                                                    </Label>
                                                    <Input
                                                        id="guardian_last_name"
                                                        value={
                                                            data.guardian_last_name
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                "guardian_last_name",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Enter last name"
                                                    />
                                                    {errors.guardian_last_name && (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                errors.guardian_last_name
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="guardian_email">
                                                    Email Address *
                                                </Label>
                                                <Input
                                                    id="guardian_email"
                                                    type="email"
                                                    value={data.guardian_email}
                                                    onChange={(e) =>
                                                        setData(
                                                            "guardian_email",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Enter email address"
                                                />
                                                {errors.guardian_email && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.guardian_email}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="guardian_phone">
                                                        Phone Number *
                                                    </Label>
                                                    <Input
                                                        id="guardian_phone"
                                                        value={
                                                            data.guardian_phone
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                "guardian_phone",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Enter phone number"
                                                    />
                                                    {errors.guardian_phone && (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                errors.guardian_phone
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="guardian_gender">
                                                        Gender *
                                                    </Label>
                                                    <Select
                                                        value={
                                                            data.guardian_gender
                                                        }
                                                        onValueChange={(
                                                            value
                                                        ) =>
                                                            setData(
                                                                "guardian_gender",
                                                                value
                                                            )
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
                                                    {errors.guardian_gender && (
                                                        <p className="text-sm text-destructive">
                                                            {
                                                                errors.guardian_gender
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="font-medium text-foreground flex items-center gap-2">
                                                <Users className="w-4 h-4" />
                                                Additional Information
                                            </h4>

                                            <div className="space-y-2">
                                                <Label htmlFor="relationship_to_student">
                                                    Relationship to Student *
                                                </Label>
                                                <Select
                                                    value={
                                                        data.relationship_to_student
                                                    }
                                                    onValueChange={(value) =>
                                                        setData(
                                                            "relationship_to_student",
                                                            value
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select relationship" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="father">
                                                            Father
                                                        </SelectItem>
                                                        <SelectItem value="mother">
                                                            Mother
                                                        </SelectItem>
                                                        <SelectItem value="guardian">
                                                            Guardian
                                                        </SelectItem>
                                                        <SelectItem value="grandfather">
                                                            Grandfather
                                                        </SelectItem>
                                                        <SelectItem value="grandmother">
                                                            Grandmother
                                                        </SelectItem>
                                                        <SelectItem value="uncle">
                                                            Uncle
                                                        </SelectItem>
                                                        <SelectItem value="aunt">
                                                            Aunt
                                                        </SelectItem>
                                                        <SelectItem value="sibling">
                                                            Sibling
                                                        </SelectItem>
                                                        <SelectItem value="other">
                                                            Other
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                {errors.relationship_to_student && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors.relationship_to_student
                                                        }
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="guardian_occupation">
                                                    Occupation
                                                </Label>
                                                <Input
                                                    id="guardian_occupation"
                                                    value={
                                                        data.guardian_occupation
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            "guardian_occupation",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Enter occupation"
                                                />
                                                {errors.guardian_occupation && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors.guardian_occupation
                                                        }
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="guardian_address">
                                                    Address
                                                </Label>
                                                <Textarea
                                                    id="guardian_address"
                                                    value={
                                                        data.guardian_address
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            "guardian_address",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Enter guardian address (if different from student)"
                                                    rows={3}
                                                />
                                                {errors.guardian_address && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors.guardian_address
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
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
                                Creating...
                            </>
                        ) : (
                            "Create Student & Guardian"
                        )}
                    </Button>
                </div>
            </form>
        </SchoolAdminLayout>
    );
}
