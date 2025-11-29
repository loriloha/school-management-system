import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { Button } from "@/Components/UI/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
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
import { Switch } from "@/Components/UI/switch";
import { Badge } from "@/Components/UI/badge";
import {
    ArrowLeft,
    Save,
    User,
    Mail,
    Phone,
    MapPin,
    Building,
    Shield,
    RefreshCw,
    UserPlus,
} from "lucide-react";
import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/UI/dialog";
import Checkbox from "@/Components/UI/Checkbox";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

export default function UserEdit({ user, schools, genders }) {
    const { data, setData, put, processing, errors, reset } = useForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        school_id: user.school_id || "",
        phone: user.phone || "",
        address: user.address || "",
        gender: user.gender || "",
        is_active: user.is_active ?? true,
    });

    const [resetPasswordModal, setResetPasswordModal] = useState(false);
    const [sendEmail, setSendEmail] = useState(true);
    const [resetResult, setResetResult] = useState(null);
    const [resetting, setResetting] = useState(false);

    // Confirmation dialog states
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        isLoading: false,
    });

    const [resetPasswordDialog, setResetPasswordDialog] = useState({
        open: false,
        isLoading: false,
    });

    const handlePasswordResetClick = () => {
        setResetPasswordDialog({
            open: true,
            isLoading: false,
        });
    };

    const handlePasswordResetConfirm = () => {
        setResetPasswordDialog((prev) => ({ ...prev, isLoading: true }));
        setResetPasswordModal(true);
        setResetPasswordDialog({ open: false, isLoading: false });
    };

    const handlePasswordReset = async () => {
        setResetting(true);
        try {
            const response = await fetch(
                route("admin.users.password.reset", user.id),
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-TOKEN": document
                            .querySelector('meta[name="csrf-token"]')
                            .getAttribute("content"),
                    },
                    body: JSON.stringify({
                        send_email: sendEmail,
                    }),
                }
            );

            const result = await response.json();

            if (result.success) {
                setResetResult({
                    type: "success",
                    message: result.message,
                    password: result.temporary_password,
                });
                setResetPasswordModal(false);
            } else {
                setResetResult({
                    type: "error",
                    message: result.message,
                });
            }
        } catch (error) {
            setResetResult({
                type: "error",
                message: "Failed to reset password. Please try again.",
            });
        } finally {
            setResetting(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        put(route("admin.users.update", user.id));
    };

    const handleSchoolChange = (value) => {
        setData("school_id", value);
    };

    // Delete handlers
    const handleDeleteClick = () => {
        setDeleteDialog({
            open: true,
            isLoading: false,
        });
    };

    const handleDeleteConfirm = () => {
        setDeleteDialog((prev) => ({ ...prev, isLoading: true }));

        router.delete(route("admin.users.destroy", user.id), {
            preserveScroll: false,
            onSuccess: () => {
                setDeleteDialog({ open: false, isLoading: false });
                // Redirect will happen automatically via Inertia
            },
            onError: () => {
                setDeleteDialog((prev) => ({ ...prev, isLoading: false }));
            },
        });
    };

    return (
        <AdminLayout
            header={
                <div className="flex items-center space-x-4">
                    <Link href={route("admin.users.index")}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to School Admins
                        </Button>
                    </Link>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Edit School Admin
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Update school admin information
                        </p>
                    </div>
                </div>
            }
        >
            <Head
                title={`Edit School Admin - ${user.first_name} ${user.last_name}`}
            />

            {/* Delete Confirmation Dialog */}
            <ConfirmationDialog
                open={deleteDialog.open}
                onOpenChange={(open) =>
                    setDeleteDialog((prev) => ({ ...prev, open }))
                }
                title="Delete School Admin"
                message={
                    <div className="space-y-2">
                        <p>
                            Are you sure you want to delete{" "}
                            <strong>
                                "{user.first_name} {user.last_name}"
                            </strong>
                            ?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            This action cannot be undone and will permanently
                            delete:
                        </p>
                        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            <li>All user account information</li>
                            <li>Admin permissions and access rights</li>
                            <li>Activity history and logs</li>
                            <li>All associated data</li>
                        </ul>
                        <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                            <p className="text-sm font-medium text-red-800 text-center">
                                ⚠️ This admin will lose access immediately and
                                cannot be reversed!
                            </p>
                        </div>
                    </div>
                }
                variant="destructive"
                confirmText="Delete Admin"
                cancelText="Cancel"
                onConfirm={handleDeleteConfirm}
                isLoading={deleteDialog.isLoading}
            />

            {/* Reset Password Confirmation Dialog */}
            <ConfirmationDialog
                open={resetPasswordDialog.open}
                onOpenChange={(open) =>
                    setResetPasswordDialog((prev) => ({ ...prev, open }))
                }
                title="Reset Password"
                message={
                    <div className="space-y-2">
                        <p>
                            Are you sure you want to reset the password for{" "}
                            <strong>
                                "{user.first_name} {user.last_name}"
                            </strong>
                            ?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            This will generate a new temporary password and:
                        </p>
                        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            <li>Invalidate their current password</li>
                            <li>
                                Require them to set a new password on next login
                            </li>
                            <li>Send a password reset email if enabled</li>
                        </ul>
                        <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-2">
                            <p className="text-sm font-medium text-blue-800 text-center">
                                The user will need to use the temporary password
                                to log in.
                            </p>
                        </div>
                    </div>
                }
                variant="warning"
                confirmText="Reset Password"
                cancelText="Cancel"
                onConfirm={handlePasswordResetConfirm}
                isLoading={resetPasswordDialog.isLoading}
            />

            {/* Assign New Admin Button */}
            <div className="flex justify-end mb-6">
                <Link href={route("admin.users.create")}>
                    <Button>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Assign New Admin
                    </Button>
                </Link>
            </div>

            <div className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <User className="w-5 h-5 mr-2" />
                                    School Admin Information
                                </CardTitle>
                                <CardDescription>
                                    Update the school admin's basic information.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={submit} className="space-y-6">
                                    {/* Basic Information */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-medium">
                                            Basic Information
                                        </h3>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="first_name">
                                                    First Name *
                                                </Label>
                                                <Input
                                                    id="first_name"
                                                    type="text"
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
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                />
                                                {errors.first_name && (
                                                    <p className="text-red-500 text-sm">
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
                                                    type="text"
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
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                />
                                                {errors.last_name && (
                                                    <p className="text-red-500 text-sm">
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
                                                        setData(
                                                            "email",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="user@example.com"
                                                    className={
                                                        errors.email
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                />
                                                {errors.email && (
                                                    <p className="text-red-500 text-sm">
                                                        {errors.email}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="gender">
                                                    Gender *
                                                </Label>
                                                <Select
                                                    value={data.gender}
                                                    onValueChange={(value) =>
                                                        setData("gender", value)
                                                    }
                                                >
                                                    <SelectTrigger
                                                        className={
                                                            errors.gender
                                                                ? "border-red-500"
                                                                : ""
                                                        }
                                                    >
                                                        <SelectValue placeholder="Select gender" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {Object.entries(
                                                            genders || {}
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
                                                {errors.gender && (
                                                    <p className="text-red-500 text-sm">
                                                        {errors.gender}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="school_id">
                                                School *
                                            </Label>
                                            <Select
                                                value={data.school_id}
                                                onValueChange={
                                                    handleSchoolChange
                                                }
                                            >
                                                <SelectTrigger
                                                    className={
                                                        errors.school_id
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                >
                                                    <SelectValue placeholder="Select a school" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {schools.map((school) => (
                                                        <SelectItem
                                                            key={school.id}
                                                            value={school.id.toString()}
                                                        >
                                                            <div className="flex items-center">
                                                                <Building className="w-4 h-4 mr-2 text-gray-500" />
                                                                {school.name} (
                                                                {school.code})
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.school_id && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.school_id}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contact Information */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-medium">
                                            Contact Information
                                        </h3>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="phone"
                                                className="flex items-center"
                                            >
                                                <Phone className="w-4 h-4 mr-2" />
                                                Phone Number
                                            </Label>
                                            <Input
                                                id="phone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        "phone",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="+251 XXX XXX XXX"
                                                className={
                                                    errors.phone
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            {errors.phone && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="address"
                                                className="flex items-center"
                                            >
                                                <MapPin className="w-4 h-4 mr-2" />
                                                Address
                                            </Label>
                                            <Textarea
                                                id="address"
                                                value={data.address}
                                                onChange={(e) =>
                                                    setData(
                                                        "address",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter full address"
                                                rows={3}
                                                className={
                                                    errors.address
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            {errors.address && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.address}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Account Status */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-medium">
                                            Account Status
                                        </h3>

                                        <div className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="space-y-0.5">
                                                <Label
                                                    htmlFor="is_active"
                                                    className="text-base"
                                                >
                                                    Account Active
                                                </Label>
                                                <p className="text-sm text-gray-600">
                                                    {data.is_active
                                                        ? "This school admin can log in and use the system"
                                                        : "This school admin cannot log in to the system"}
                                                </p>
                                            </div>
                                            <Switch
                                                id="is_active"
                                                checked={data.is_active}
                                                onCheckedChange={(checked) =>
                                                    setData(
                                                        "is_active",
                                                        checked
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    {/* Role Information Alert */}
                                    <Alert className="bg-blue-50 border-blue-200">
                                        <AlertDescription className="text-sm">
                                            <strong>School Admin</strong> - Can
                                            manage their assigned school,
                                            including staff, students, academic
                                            setup, and all school operations.
                                            They have full control over their
                                            school's data and can create other
                                            user roles within their school.
                                        </AlertDescription>
                                    </Alert>

                                    {/* Form Actions */}
                                    <div className="flex items-center justify-between pt-6 border-t">
                                        <div className="flex space-x-3">
                                            <Link
                                                href={route(
                                                    "admin.users.index"
                                                )}
                                            >
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                >
                                                    Cancel
                                                </Button>
                                            </Link>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => reset()}
                                                disabled={processing}
                                            >
                                                Reset Changes
                                            </Button>
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="min-w-[120px]"
                                        >
                                            {processing ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                                    Updating...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4 mr-2" />
                                                    Update Admin
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Admin Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    School Admin Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                        <span className="text-white font-medium text-sm">
                                            {user?.first_name
                                                ? user.first_name[0] +
                                                  (user.last_name?.[0] || "")
                                                : "SA"}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-medium">
                                            {user.first_name} {user.last_name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Role:
                                        </span>
                                        <Badge variant="secondary">
                                            School Admin
                                        </Badge>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Status:
                                        </span>
                                        <Badge
                                            variant={
                                                user.is_active
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {user.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </Badge>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            School:
                                        </span>
                                        <span className="text-right">
                                            {user.school?.name ||
                                                "Not assigned"}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Gender:
                                        </span>
                                        <span className="text-right capitalize">
                                            {user.gender || "Not specified"}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Member since:
                                        </span>
                                        <span>
                                            {new Date(
                                                user.created_at
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Last updated:
                                        </span>
                                        <span>
                                            {new Date(
                                                user.updated_at
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Quick Actions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    onClick={handlePasswordResetClick}
                                    disabled={processing}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Reset Password
                                </Button>

                                <div className="pt-3 border-t">
                                    <Button
                                        variant="destructive"
                                        className="w-full justify-start"
                                        onClick={handleDeleteClick}
                                        disabled={processing}
                                    >
                                        <Shield className="w-4 h-4 mr-2" />
                                        Delete School Admin
                                    </Button>
                                    <p className="text-xs text-gray-500 mt-2">
                                        Note: This action cannot be undone.
                                        School admin data will be permanently
                                        removed.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* System Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    System Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            User ID:
                                        </span>
                                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                            {user.id}
                                        </code>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Email Verified:
                                        </span>
                                        <span>
                                            {user.email_verified_at
                                                ? new Date(
                                                      user.email_verified_at
                                                  ).toLocaleDateString()
                                                : "Not verified"}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Reset Password Modal */}
            <Dialog
                open={resetPasswordModal}
                onOpenChange={setResetPasswordModal}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reset Password</DialogTitle>
                        <DialogDescription>
                            Reset password for {user.first_name}{" "}
                            {user.last_name}. This will generate a new temporary
                            password.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="send-email"
                                checked={sendEmail}
                                onCheckedChange={(checked) =>
                                    setSendEmail(checked)
                                }
                            />
                            <label
                                htmlFor="send-email"
                                className="text-sm font-medium leading-none"
                            >
                                Send password reset email to user
                            </label>
                        </div>

                        {!sendEmail && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                <p className="text-sm text-yellow-800">
                                    <strong>Note:</strong> The temporary
                                    password will be shown on screen. You must
                                    communicate it to the user securely.
                                </p>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setResetPasswordModal(false)}
                            disabled={resetting}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handlePasswordReset}
                            disabled={resetting}
                        >
                            {resetting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                    Resetting...
                                </>
                            ) : (
                                "Reset Password"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reset Result Alert */}
            {resetResult && (
                <div
                    className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
                        resetResult.type === "success"
                            ? "bg-green-50 border border-green-200"
                            : "bg-red-50 border border-red-200"
                    }`}
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <h4
                                className={`font-medium ${
                                    resetResult.type === "success"
                                        ? "text-green-800"
                                        : "text-red-800"
                                }`}
                            >
                                {resetResult.type === "success"
                                    ? "Success"
                                    : "Error"}
                            </h4>
                            <p
                                className={`text-sm ${
                                    resetResult.type === "success"
                                        ? "text-green-700"
                                        : "text-red-700"
                                }`}
                            >
                                {resetResult.message}
                            </p>
                            {resetResult.password && (
                                <div className="mt-2 p-2 bg-gray-100 rounded">
                                    <p className="text-sm font-mono">
                                        {resetResult.password}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">
                                        Copy this password and provide it to the
                                        user securely.
                                    </p>
                                </div>
                            )}
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setResetResult(null)}
                            className={`ml-4 ${
                                resetResult.type === "success"
                                    ? "text-green-600"
                                    : "text-red-600"
                            }`}
                        >
                            ×
                        </Button>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
