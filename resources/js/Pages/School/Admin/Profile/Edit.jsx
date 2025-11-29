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
import { Alert, AlertDescription } from "@/Components/UI/alert";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    Save,
    Upload,
    Camera,
    X,
    School,
    Shield,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

export default function Edit({ user, flash }) {
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [imagePreview, setImagePreview] = useState(
        user.profile_img ? `/storage/${user.profile_img}` : null
    );

    const fileInputRef = useRef(null);

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        confirmText: "Update Profile",
        cancelText: "Cancel",
        onConfirm: null,
        isLoading: false,
    });

    const { data, setData, errors, processing, recentlySuccessful } = useForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
        gender: user.gender || "",
        address: user.address || "",
        profile_img: null,
        current_password: "",
        password: "",
        password_confirmation: "",
    });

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
        setImagePreview(
            user.profile_img ? `/storage/${user.profile_img}` : null
        );
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const hasPasswordErrors = errors.current_password || errors.password;

    const handleSubmit = (e) => {
        e.preventDefault();

        // Check if password fields are filled
        const isChangingPassword =
            data.current_password ||
            data.password ||
            data.password_confirmation;

        if (isChangingPassword) {
            // Validate password fields
            if (!data.current_password) {
                showConfirmation({
                    title: "Missing Current Password",
                    message:
                        "Please enter your current password to change your password.",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }

            if (!data.password) {
                showConfirmation({
                    title: "Missing New Password",
                    message: "Please enter a new password.",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }

            if (data.password !== data.password_confirmation) {
                showConfirmation({
                    title: "Passwords Don't Match",
                    message:
                        "New password and confirmation password do not match.",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }
        }

        showConfirmation({
            title: "Update Profile",
            message:
                "Are you sure you want to update your profile information?",
            variant: "default",
            confirmText: "Update Profile",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));

                // Create FormData to handle file upload
                const formData = new FormData();
                formData.append("_method", "patch");
                formData.append("first_name", data.first_name);
                formData.append("last_name", data.last_name);
                formData.append("email", data.email);
                formData.append("phone", data.phone || "");
                formData.append("gender", data.gender || "");
                formData.append("address", data.address || "");

                // Only append password fields if they are provided
                if (data.current_password) {
                    formData.append("current_password", data.current_password);
                }
                if (data.password) {
                    formData.append("password", data.password);
                    formData.append(
                        "password_confirmation",
                        data.password_confirmation
                    );
                }

                // Append profile image if selected
                if (data.profile_img) {
                    formData.append("profile_img", data.profile_img);
                }

                router.post(route("school-admin.profile.update"), formData, {
                    onSuccess: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            open: false,
                            isLoading: false,
                        }));
                        // Clear password fields after successful update
                        setData("current_password", "");
                        setData("password", "");
                        setData("password_confirmation", "");
                    },
                    onError: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            isLoading: false,
                        }));
                    },
                    preserveScroll: true,
                });
            },
        });
    };

    const handleCancel = () => {
        router.get(route("school-admin.dashboard"));
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
        } catch (error) {
            return "N/A";
        }
    };

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" onClick={handleCancel}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Profile Settings
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage your personal information and account
                            settings
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Profile Settings - School Admin" />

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

            {/* Success Message */}
            {(recentlySuccessful || flash.success) && (
                <Alert className="mb-6 bg-green-50 border-green-200">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                        {flash.success || "Profile updated successfully!"}
                    </AlertDescription>
                </Alert>
            )}

            {/* Error Message for Password */}
            {hasPasswordErrors && (
                <Alert className="mb-6 bg-red-50 border-red-200">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                        Please check your password fields for errors.
                    </AlertDescription>
                </Alert>
            )}

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Profile Form */}
                    <div className="lg:col-span-2 space-y-6">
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
                                            disabled={processing}
                                        />
                                        {errors.last_name && (
                                            <p className="text-sm text-destructive">
                                                {errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="email"
                                        className="flex items-center gap-2"
                                    >
                                        <Mail className="w-4 h-4" />
                                        Email Address *
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData("email", e.target.value)
                                        }
                                        disabled={processing}
                                    />
                                    {errors.email && (
                                        <p className="text-sm text-destructive">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="phone"
                                            className="flex items-center gap-2"
                                        >
                                            <Phone className="w-4 h-4" />
                                            Phone Number
                                        </Label>
                                        <Input
                                            id="phone"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData("phone", e.target.value)
                                            }
                                            placeholder="Optional"
                                            disabled={processing}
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
                                            disabled={processing}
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
                                                <SelectItem value="other">
                                                    Other
                                                </SelectItem>
                                                <SelectItem value="prefer_not_to_say">
                                                    Prefer not to say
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
                                    <Label
                                        htmlFor="address"
                                        className="flex items-center gap-2"
                                    >
                                        <MapPin className="w-4 h-4" />
                                        Address
                                    </Label>
                                    <Textarea
                                        id="address"
                                        value={data.address}
                                        onChange={(e) =>
                                            setData("address", e.target.value)
                                        }
                                        rows={3}
                                        placeholder="Optional"
                                        disabled={processing}
                                    />
                                    {errors.address && (
                                        <p className="text-sm text-destructive">
                                            {errors.address}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Password Change */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="w-5 h-5" />
                                    Change Password
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-sm text-muted-foreground mb-4">
                                    Leave password fields blank if you don't
                                    want to change your password.
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="current_password">
                                        Current Password
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="current_password"
                                            type={
                                                showCurrentPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            value={data.current_password}
                                            onChange={(e) =>
                                                setData(
                                                    "current_password",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter current password"
                                            className="pr-10"
                                            disabled={processing}
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                            onClick={() =>
                                                setShowCurrentPassword(
                                                    !showCurrentPassword
                                                )
                                            }
                                            disabled={processing}
                                        >
                                            {showCurrentPassword ? (
                                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                    {errors.current_password && (
                                        <p className="text-sm text-red-600">
                                            {errors.current_password}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="password">
                                            New Password
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="password"
                                                type={
                                                    showNewPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                value={data.password}
                                                onChange={(e) =>
                                                    setData(
                                                        "password",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter new password"
                                                className="pr-10"
                                                disabled={processing}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                onClick={() =>
                                                    setShowNewPassword(
                                                        !showNewPassword
                                                    )
                                                }
                                                disabled={processing}
                                            >
                                                {showNewPassword ? (
                                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                                )}
                                            </Button>
                                        </div>
                                        {errors.password && (
                                            <p className="text-sm text-red-600">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password_confirmation">
                                            Confirm Password
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="password_confirmation"
                                                type={
                                                    showConfirmPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                value={
                                                    data.password_confirmation
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "password_confirmation",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Confirm new password"
                                                className="pr-10"
                                                disabled={processing}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword
                                                    )
                                                }
                                                disabled={processing}
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                {data.password && (
                                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                        <p className="text-sm text-blue-800">
                                            <strong>
                                                Password Requirements:
                                            </strong>{" "}
                                            At least 8 characters with a mix of
                                            letters, numbers, and symbols.
                                        </p>
                                    </div>
                                )}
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
                                        <div className="w-32 h-32 bg-muted rounded-full flex items-center justify-center overflow-hidden border-2 border-border">
                                            {imagePreview ? (
                                                <img
                                                    src={imagePreview}
                                                    alt="Profile preview"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <User className="w-16 h-16 text-muted-foreground" />
                                            )}
                                        </div>
                                        {imagePreview && (
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                className="absolute -top-2 -right-2 w-8 h-8 rounded-full p-0"
                                                onClick={removeImage}
                                                disabled={processing}
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>

                                    <div className="text-center">
                                        <p className="text-sm text-muted-foreground mb-2">
                                            Upload a new profile image (max 5MB)
                                        </p>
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
                                            className="w-full"
                                        >
                                            <Upload className="w-4 h-4 mr-2" />
                                            {imagePreview
                                                ? "Change Image"
                                                : "Upload Image"}
                                        </Button>
                                    </div>
                                </div>
                                {errors.profile_img && (
                                    <p className="text-sm text-destructive text-center">
                                        {errors.profile_img}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Account Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-sm">
                                    <Shield className="w-4 h-4" />
                                    Account Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Member Since
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(user.created_at)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Last Updated
                                    </span>
                                    <span className="font-medium">
                                        {formatDate(user.updated_at)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Role
                                    </span>
                                    <span className="font-medium">
                                        School Administrator
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* School Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-sm">
                                    <School className="w-4 h-4" />
                                    School Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div>
                                    <Label className="text-xs font-medium text-muted-foreground">
                                        School Name
                                    </Label>
                                    <p className="text-sm font-medium">
                                        {user.school?.name || "Not assigned"}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-xs font-medium text-muted-foreground">
                                        School ID
                                    </Label>
                                    <p className="text-sm font-mono">
                                        {user.school?.id || "N/A"}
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
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full"
                                >
                                    {processing ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-2" />
                                            Update Profile
                                        </>
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleCancel}
                                    disabled={processing}
                                    className="w-full"
                                >
                                    Cancel
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </SchoolAdminLayout>
    );
}
