import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, router } from "@inertiajs/react";
import { Button } from "@/Components/UI/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Building,
    Calendar,
    User,
    Shield,
    Edit,
    RefreshCw,
} from "lucide-react";
import { useState } from "react";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

export default function UserShow({ user, roles }) {
    const [resetPasswordModal, setResetPasswordModal] = useState(false);

    // Confirmation dialog states
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        isLoading: false,
    });

    const [resetPasswordDialog, setResetPasswordDialog] = useState({
        open: false,
        isLoading: false,
    });

    const getRoleBadgeVariant = (role) => {
        const variants = {
            school_admin: "secondary",
        };
        return variants[role] || "outline";
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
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

    // Password reset handlers
    const handlePasswordResetClick = () => {
        setResetPasswordDialog({
            open: true,
            isLoading: false,
        });
    };

    const handlePasswordResetConfirm = () => {
        setResetPasswordDialog((prev) => ({ ...prev, isLoading: true }));

        router.post(
            route("admin.users.password-reset", user.id),
            {
                send_email: true,
            },
            {
                onSuccess: () => {
                    setResetPasswordDialog({ open: false, isLoading: false });
                    // Success handled by flash message
                },
                onError: () => {
                    setResetPasswordDialog((prev) => ({
                        ...prev,
                        isLoading: false,
                    }));
                },
            }
        );
    };

    return (
        <AdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href={route("admin.users.index")}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to School Admins
                            </Button>
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                School Admin Profile
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Viewing details for school admin {user.name}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Badge
                            variant={user.is_active ? "default" : "secondary"}
                        >
                            {user.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <Badge variant={getRoleBadgeVariant(user.role)}>
                            School Admin
                        </Badge>
                    </div>
                </div>
            }
        >
            <Head title={`School Admin Profile - ${user.name}`} />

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
                            <strong>"{user.name}"</strong>?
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
                        {user.school && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-2">
                                <p className="text-sm font-medium text-yellow-800 text-center">
                                    ⚠️ This will remove admin access for{" "}
                                    <strong>{user.school.name}</strong>
                                </p>
                            </div>
                        )}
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
                            <strong>"{user.name}"</strong>?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            This will generate a new temporary password and:
                        </p>
                        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            <li>Invalidate their current password</li>
                            <li>
                                Require them to set a new password on next login
                            </li>
                            <li>Send a password reset email to {user.email}</li>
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

            <div className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Profile Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <User className="w-5 h-5 mr-2" />
                                    Profile Information
                                </CardTitle>
                                <CardDescription>
                                    Basic information and contact details for{" "}
                                    {user.name}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* User Avatar and Basic Info */}
                                <div className="flex items-center space-x-4">
                                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                        <span className="text-white font-medium text-xl">
                                            {user.name
                                                .split(" ")
                                                .map((n) => n[0])
                                                .join("")}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold">
                                            {user.name}
                                        </h3>
                                        <p className="text-gray-600">
                                            School Admin
                                        </p>
                                    </div>
                                </div>

                                {/* Contact Information */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <h4 className="font-medium text-lg">
                                            Contact Details
                                        </h4>

                                        <div className="flex items-center space-x-3">
                                            <Mail className="w-5 h-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-600">
                                                    Email
                                                </p>
                                                <p className="font-medium">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>

                                        {user.phone && (
                                            <div className="flex items-center space-x-3">
                                                <Phone className="w-5 h-5 text-gray-400" />
                                                <div>
                                                    <p className="text-sm text-gray-600">
                                                        Phone
                                                    </p>
                                                    <p className="font-medium">
                                                        {user.phone}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {user.address && (
                                            <div className="flex items-start space-x-3">
                                                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600">
                                                        Address
                                                    </p>
                                                    <p className="font-medium">
                                                        {user.address}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="font-medium text-lg">
                                            Account Information
                                        </h4>

                                        <div className="flex items-center space-x-3">
                                            <Shield className="w-5 h-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-600">
                                                    Role
                                                </p>
                                                <Badge
                                                    variant={getRoleBadgeVariant(
                                                        user.role
                                                    )}
                                                >
                                                    School Admin
                                                </Badge>
                                            </div>
                                        </div>

                                        {user.school && (
                                            <div className="flex items-center space-x-3">
                                                <Building className="w-5 h-5 text-gray-400" />
                                                <div>
                                                    <p className="text-sm text-gray-600">
                                                        School
                                                    </p>
                                                    <p className="font-medium">
                                                        {user.school.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {user.school.code}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-center space-x-3">
                                            <Calendar className="w-5 h-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-600">
                                                    Member Since
                                                </p>
                                                <p className="font-medium">
                                                    {formatDate(
                                                        user.created_at
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* System Information Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>System Information</CardTitle>
                                <CardDescription>
                                    Technical details and account status
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">
                                                User ID:
                                            </span>
                                            <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                                                {user.id}
                                            </code>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">
                                                Account Status:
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
                                                Email Verified:
                                            </span>
                                            <span>
                                                {user.email_verified_at
                                                    ? formatDate(
                                                          user.email_verified_at
                                                      )
                                                    : "Not verified"}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">
                                                Last Updated:
                                            </span>
                                            <span>
                                                {formatDate(user.updated_at)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">
                                                Last Login:
                                            </span>
                                            <span>
                                                {user.last_login_at
                                                    ? formatDate(
                                                          user.last_login_at
                                                      )
                                                    : "Never logged in"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">
                                                Login Count:
                                            </span>
                                            <span>{user.login_count || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-6">
                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Quick Actions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Link
                                    href={route("admin.users.edit", user.id)}
                                    className="block"
                                >
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                    >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit School Admin
                                    </Button>
                                </Link>

                                <Button
                                    variant="outline"
                                    className="w-full justify-start"
                                    onClick={handlePasswordResetClick}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Reset Password
                                </Button>

                                <div className="pt-3 border-t">
                                    <Button
                                        variant="destructive"
                                        className="w-full justify-start"
                                        onClick={handleDeleteClick}
                                    >
                                        <Shield className="w-4 h-4 mr-2" />
                                        Delete School Admin
                                    </Button>
                                    <p className="text-xs text-gray-500 mt-2">
                                        Note: This action cannot be undone.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Role Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Role Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2 text-sm">
                                    <p className="text-gray-600">
                                        School Admin can manage their assigned
                                        school, including staff, students,
                                        academic setup, and all school
                                        operations. They have full control over
                                        their school's data and can create other
                                        user roles within their school.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
