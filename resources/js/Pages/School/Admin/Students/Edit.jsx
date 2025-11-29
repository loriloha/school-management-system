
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
    Save,
    Upload,
    Camera,
    X,
    Plus,
    Search,
    Mail,
    Phone,
    Briefcase,
    MapPin,
} from "lucide-react";

export default function Edit({
    student,
    gradeLevels,
    statusOptions,
    classes = [],
    existingGuardians = [],
}) {
    // Format dates for input fields (YYYY-MM-DD)
    const formatDateForInput = (dateString) => {
        if (!dateString) return "";
        try {
            const date = new Date(dateString);
            return date.toISOString().split("T")[0];
        } catch (error) {
            console.error("Error formatting date:", error);
            return "";
        }
    };

    // Get primary guardian
    const primaryGuardian =
        student.guardians && student.guardians.length > 0
            ? student.guardians[0]
            : null;

    const { data, setData, errors, put, processing } = useForm({
        // User fields
        first_name: student.user?.first_name || "",
        last_name: student.user?.last_name || "",
        email: student.user?.email || "",
        phone: student.user?.phone || "",
        gender: student.user?.gender || "",
        address: student.user?.address || "",
        profile_img: null,

        // Student fields
        admission_number: student.admission_number || "",
        birth_date: formatDateForInput(student.birth_date),
        grade_level: student.grade_level?.toString() || "",
        health_info: student.health_info || "",
        emergency_contact: student.emergency_contact || "",
        blood_group: student.blood_group || "",
        enrollment_date: formatDateForInput(student.enrollment_date),
        status: student.status || "active",
        class_id: student.class_id?.toString() || "",

        // Guardian selection
        selected_guardian_id: primaryGuardian?.id?.toString() || "",

        // Guardian fields (only used when creating new guardian)
        guardian_first_name: primaryGuardian?.user?.first_name || "",
        guardian_last_name: primaryGuardian?.user?.last_name || "",
        guardian_email: primaryGuardian?.user?.email || "",
        guardian_phone: primaryGuardian?.user?.phone || "",
        guardian_gender: primaryGuardian?.user?.gender || "",
        guardian_address: primaryGuardian?.user?.address || "",
        guardian_occupation: primaryGuardian?.occupation || "",
        relationship_to_student:
            primaryGuardian?.pivot?.relationship_to_student || "",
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

    const [imagePreview, setImagePreview] = useState(
        student.user?.profile_img || null
    );
    const [guardianImagePreview, setGuardianImagePreview] = useState(null);
    const [filteredClasses, setFilteredClasses] = useState([]);
    const [showGuardianForm, setShowGuardianForm] = useState(false);
    const [guardianSearch, setGuardianSearch] = useState("");
    const [selectedGuardianDetails, setSelectedGuardianDetails] = useState(null);
    const [filteredGuardians, setFilteredGuardians] = useState(existingGuardians);

    const fileInputRef = useRef(null);
    const guardianFileInputRef = useRef(null);

    // Filter guardians based on search
    useEffect(() => {
        if (!guardianSearch.trim()) {
            setFilteredGuardians(existingGuardians);
            return;
        }

        const searchTerm = guardianSearch.toLowerCase();
        const filtered = existingGuardians.filter((guardian) => {
            const fullName = `${guardian.user?.first_name || ""} ${
                guardian.user?.last_name || ""
            }`.toLowerCase();
            const email = guardian.user?.email?.toLowerCase() || "";
            const phone = guardian.user?.phone?.toLowerCase() || "";
            const occupation = guardian.occupation?.toLowerCase() || "";

            return (
                fullName.includes(searchTerm) ||
                email.includes(searchTerm) ||
                phone.includes(searchTerm) ||
                occupation.includes(searchTerm)
            );
        });

        setFilteredGuardians(filtered);
    }, [guardianSearch, existingGuardians]);

    // Filter classes based on selected grade level
    useEffect(() => {
        if (data.grade_level && classes.length > 0) {
            const filtered = classes.filter((cls) => {
                if (!cls.name) return false;

                const gradeMatch = cls.name.match(/Grade\s+(\d+)/i);
                if (!gradeMatch) return false;

                const classGrade = gradeMatch[1];
                return classGrade === data.grade_level;
            });

            setFilteredClasses(filtered);

            // Reset class_id if current class doesn't match the new grade level
            if (data.class_id) {
                const currentClass = classes.find(
                    (cls) => cls.id.toString() === data.class_id
                );
                if (currentClass) {
                    const currentClassGradeMatch =
                        currentClass.name.match(/Grade\s+(\d+)/i);
                    if (
                        currentClassGradeMatch &&
                        currentClassGradeMatch[1] !== data.grade_level
                    ) {
                        setData("class_id", "");
                    }
                }
            }
        } else {
            setFilteredClasses([]);
            if (data.class_id) {
                setData("class_id", "");
            }
        }
    }, [data.grade_level, data.class_id, classes]);

    // Update selected guardian details when guardian is selected
    useEffect(() => {
        if (data.selected_guardian_id) {
            const guardian = existingGuardians.find(
                (g) => g.id.toString() === data.selected_guardian_id
            );
            setSelectedGuardianDetails(guardian || null);
            
            if (guardian) {
                setData(
                    "relationship_to_student",
                    guardian.pivot?.relationship_to_student || "guardian"
                );
            }
        } else {
            setSelectedGuardianDetails(null);
        }
    }, [data.selected_guardian_id, existingGuardians]);

    // Handle guardian selection
    const handleGuardianSelect = (guardianId) => {
        setData("selected_guardian_id", guardianId);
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
        setData("relationship_to_student", "");
        setData("guardian_profile_img", null);
        setGuardianImagePreview(null);
        setSelectedGuardianDetails(null);
        setGuardianSearch(""); // Clear search when switching to new guardian
    };

    // Use existing guardian
    const handleUseExistingGuardian = () => {
        setShowGuardianForm(false);
        setData("selected_guardian_id", primaryGuardian?.id?.toString() || "");
        setData(
            "relationship_to_student",
            primaryGuardian?.pivot?.relationship_to_student || ""
        );
        setGuardianSearch(""); // Clear search when switching back
    };

    // Clear search
    const handleClearSearch = () => {
        setGuardianSearch("");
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
                setGuardianImagePreview(e.target.result);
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

    const removeGuardianImage = () => {
        setData("guardian_profile_img", null);
        setGuardianImagePreview(null);
        if (guardianFileInputRef.current) {
            guardianFileInputRef.current.value = "";
        }
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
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
            'first_name', 'last_name', 'email', 'gender',
            'admission_number', 'birth_date', 'grade_level', 'enrollment_date', 'status', 'class_id'
        ];

        // Validate guardian fields based on selection
        let requiredGuardianFields = [];
        if (showGuardianForm) {
            requiredGuardianFields = [
                'guardian_first_name', 'guardian_last_name', 'guardian_email',
                'guardian_phone', 'guardian_gender', 'relationship_to_student'
            ];
        } else {
            requiredGuardianFields = ['selected_guardian_id', 'relationship_to_student'];
        }

        const missingFields = [...requiredStudentFields, ...requiredGuardianFields]
            .filter(field => !data[field] || data[field].toString().trim() === '');

        if (missingFields.length > 0) {
            showConfirmation({
                title: "Missing Information",
                message: `Please fill in all required fields before updating the student. Missing: ${missingFields.map(field => field.replace(/_/g, ' ')).join(', ')}`,
                variant: "warning",
                confirmText: "OK",
                onConfirm: () => setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        showConfirmation({
            title: "Update Student",
            message: `Are you sure you want to update ${student.user?.first_name} ${student.user?.last_name}'s information?`,
            variant: "default",
            confirmText: "Update Student",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));

                // Use post method with _method=PUT for file uploads
                router.post(
                    route("school-admin.students.update", student.id),
                    {
                        ...data,
                        _method: 'PUT' // This tells Laravel to treat it as a PUT request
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
        router.get(route("school-admin.students.index"));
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

    const getGuardianImageUrl = () => {
        if (guardianImagePreview && typeof guardianImagePreview === "string") {
            if (guardianImagePreview.startsWith("data:")) {
                return guardianImagePreview;
            }
            return `/storage/${guardianImagePreview}`;
        }
        if (primaryGuardian?.user?.profile_img) {
            return `/storage/${primaryGuardian.user.profile_img}`;
        }
        return null;
    };

    const studentName = student.user
        ? `${student.user.first_name} ${student.user.last_name}`
        : "Student";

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
                            Edit Student
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Update student information for {studentName}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Edit ${studentName}`} />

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
                                                student.user?.profile_img
                                            ) ? (
                                                <>
                                                    <img
                                                        src={getImageUrl(
                                                            imagePreview,
                                                            student.user
                                                                ?.profile_img
                                                        )}
                                                        alt="Student preview"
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
                                                student.user?.profile_img
                                            )
                                                ? "Change Photo"
                                                : "Upload Photo"}
                                        </Button>
                                        <p className="text-xs text-muted-foreground">
                                            JPEG, PNG, GIF. Max 5MB.
                                        </p>
                                        {student.user?.profile_img &&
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

                    {/* Student Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="w-5 h-5" />
                                Student Information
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
                                    <Label htmlFor="grade_level">
                                        Grade Level *
                                    </Label>
                                    <Select
                                        value={data.grade_level}
                                        onValueChange={(value) =>
                                            setData("grade_level", value)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select grade" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {gradeLevels.map((grade) => (
                                                <SelectItem
                                                    key={grade}
                                                    value={grade.toString()}
                                                >
                                                    Grade {grade}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.grade_level && (
                                        <p className="text-sm text-destructive">
                                            {errors.grade_level}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="class_id">
                                    Class/Section *
                                </Label>
                                <Select
                                    value={data.class_id}
                                    onValueChange={(value) =>
                                        setData("class_id", value)
                                    }
                                    disabled={
                                        !data.grade_level ||
                                        filteredClasses.length === 0
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue
                                            placeholder={
                                                !data.grade_level
                                                    ? "Select grade level first"
                                                    : filteredClasses.length ===
                                                      0
                                                    ? "No classes available for this grade"
                                                    : "Select class"
                                            }
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filteredClasses.map((cls) => (
                                            <SelectItem
                                                key={cls.id}
                                                value={cls.id.toString()}
                                            >
                                                {cls.name}{" "}
                                                {cls.section
                                                    ? `- ${cls.section}`
                                                    : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.class_id && (
                                    <p className="text-sm text-destructive">
                                        {errors.class_id}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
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
                                            {Object.entries(statusOptions).map(
                                                ([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                )
                                            )}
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
                                    placeholder="Optional"
                                />
                                {errors.emergency_contact && (
                                    <p className="text-sm text-destructive">
                                        {errors.emergency_contact}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="blood_group">Blood Group</Label>
                                <Input
                                    id="blood_group"
                                    value={data.blood_group}
                                    onChange={(e) =>
                                        setData("blood_group", e.target.value)
                                    }
                                    placeholder="Optional"
                                />
                                {errors.blood_group && (
                                    <p className="text-sm text-destructive">
                                        {errors.blood_group}
                                    </p>
                                )}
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
                                    rows={3}
                                    placeholder="Optional health information..."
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
                                                        placeholder="Search by name, email, phone, or occupation..."
                                                        value={guardianSearch}
                                                        onChange={(e) =>
                                                            setGuardianSearch(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="pl-10 pr-10"
                                                    />
                                                    {guardianSearch && (
                                                        <button
                                                            type="button"
                                                            onClick={handleClearSearch}
                                                            className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                                {guardianSearch && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {filteredGuardians.length} guardian(s) found
                                                    </p>
                                                )}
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
                                                        <SelectValue 
                                                            placeholder={
                                                                filteredGuardians.length > 0 
                                                                    ? "Select a guardian" 
                                                                    : guardianSearch
                                                                    ? "No guardians found"
                                                                    : "Select a guardian"
                                                            } 
                                                        />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {filteredGuardians.length > 0 ? (
                                                            filteredGuardians.map(
                                                                (guardian) => (
                                                                    <SelectItem
                                                                        key={
                                                                            guardian.id
                                                                        }
                                                                        value={guardian.id.toString()}
                                                                    >
                                                                        {guardian.user?.first_name} {guardian.user?.last_name}
                                                                    </SelectItem>
                                                                )
                                                            )
                                                        ) : (
                                                            <div className="px-3 py-2 text-sm text-muted-foreground text-center">
                                                                No guardians found
                                                            </div>
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                {errors.selected_guardian_id && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.selected_guardian_id}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Selected Guardian Details */}
                                            {selectedGuardianDetails && (
                                                <div className="border rounded-lg p-4 bg-muted/50">
                                                    <h4 className="font-medium text-foreground mb-3">
                                                        Selected Guardian Details
                                                    </h4>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="flex items-start space-x-3">
                                                            <div className="flex-shrink-0">
                                                                {selectedGuardianDetails.user?.profile_img ? (
                                                                    <img
                                                                        src={`/storage/${selectedGuardianDetails.user.profile_img}`}
                                                                        alt={selectedGuardianDetails.user.first_name}
                                                                        className="w-12 h-12 rounded-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                                                                        <User className="w-6 h-6 text-muted-foreground" />
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="space-y-1">
                                                                <h5 className="font-medium">
                                                                    {selectedGuardianDetails.user.first_name} {selectedGuardianDetails.user.last_name}
                                                                </h5>
                                                                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                                                                    <Mail className="w-3 h-3" />
                                                                    <span>{selectedGuardianDetails.user.email}</span>
                                                                </div>
                                                                {selectedGuardianDetails.user.phone && (
                                                                    <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                                                                        <Phone className="w-3 h-3" />
                                                                        <span>{selectedGuardianDetails.user.phone}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2">
                                                            {selectedGuardianDetails.occupation && (
                                                                <div className="flex items-center space-x-2 text-sm">
                                                                    <Briefcase className="w-4 h-4 text-muted-foreground" />
                                                                    <span>{selectedGuardianDetails.occupation}</span>
                                                                </div>
                                                            )}
                                                            {selectedGuardianDetails.user?.gender && (
                                                                <div className="flex items-center space-x-2 text-sm">
                                                                    <User className="w-4 h-4 text-muted-foreground" />
                                                                    <span className="capitalize">{selectedGuardianDetails.user.gender}</span>
                                                                </div>
                                                            )}
                                                            {selectedGuardianDetails.user?.address && (
                                                                <div className="flex items-start space-x-2 text-sm">
                                                                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                                                                    <span className="flex-1">{selectedGuardianDetails.user.address}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {data.selected_guardian_id && (
                                                <div className="space-y-2">
                                                    <Label htmlFor="relationship_to_student">
                                                        Relationship to Student *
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
                                                            {errors.relationship_to_student}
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
                                            {/* Guardian Profile Image */}
                                            <div className="space-y-2">
                                                <Label>
                                                    Guardian Profile Image
                                                </Label>
                                                <div className="flex items-center space-x-4">
                                                    <div className="relative">
                                                        <div className="w-20 h-20 rounded-full border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50 overflow-hidden">
                                                            {getGuardianImageUrl() ? (
                                                                <>
                                                                    <img
                                                                        src={getGuardianImageUrl()}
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
                                                                        <X className="w-3 h-3" />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <Camera className="w-6 h-6 text-muted-foreground" />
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
                                                            {getGuardianImageUrl()
                                                                ? "Change Photo"
                                                                : "Upload Photo"}
                                                        </Button>
                                                        <p className="text-xs text-muted-foreground">
                                                            JPEG, PNG, GIF. Max
                                                            5MB.
                                                        </p>
                                                    </div>
                                                </div>
                                                {errors.guardian_profile_img && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.guardian_profile_img}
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
                                                    />
                                                    {errors.guardian_first_name && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.guardian_first_name}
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
                                                    />
                                                    {errors.guardian_last_name && (
                                                        <p className="text-sm text-destructive">
                                                            {errors.guardian_last_name}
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
                                                />
                                                {errors.guardian_email && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.guardian_email}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="guardian_phone">
                                                    Phone Number *
                                                </Label>
                                                <Input
                                                    id="guardian_phone"
                                                    value={data.guardian_phone}
                                                    onChange={(e) =>
                                                        setData(
                                                            "guardian_phone",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                                {errors.guardian_phone && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.guardian_phone}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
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
                                                            {errors.guardian_gender}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="relationship_to_student">
                                                        Relationship *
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
                                                            {errors.relationship_to_student}
                                                        </p>
                                                    )}
                                                </div>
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
                                                    placeholder="Optional"
                                                />
                                                {errors.guardian_occupation && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.guardian_occupation}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="guardian_address">
                                                    Address
                                                </Label>
                                                <Textarea
                                                    id="guardian_address"
                                                    value={data.guardian_address}
                                                    onChange={(e) =>
                                                        setData(
                                                            "guardian_address",
                                                            e.target.value
                                                        )
                                                    }
                                                    rows={4}
                                                    placeholder="Optional"
                                                />
                                                {errors.guardian_address && (
                                                    <p className="text-sm text-destructive">
                                                        {errors.guardian_address}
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

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 mt-6">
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
                        disabled={processing}
                        className="min-w-32"
                    >
                        {processing ? (
                            <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                <span>Updating...</span>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-2">
                                <Save className="w-4 h-4" />
                                <span>Update Student</span>
                            </div>
                        )}
                    </Button>
                </div>
            </form>
        </SchoolAdminLayout>
    );
}
