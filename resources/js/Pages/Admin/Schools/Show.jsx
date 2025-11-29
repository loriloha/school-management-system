import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, router } from "@inertiajs/react";
import { useState } from "react";
import { Button } from "@/Components/UI/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/UI/tabs";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    ArrowLeft,
    Building2,
    Users,
    GraduationCap,
    UserCheck,
    Calendar,
    Phone,
    Mail,
    Globe,
    MapPin,
    Edit,
    Trash2,
    BarChart3,
    BookOpen,
    CreditCard,
    Settings,
} from "lucide-react";

export default function SchoolShow({ school, stats }) {
    const safeStats = stats || {
        total_users: 0,
        total_students: 0,
        total_teachers: 0,
        capacity_percentage: 0,
        is_at_capacity: false,
    };

    // Delete confirmation dialog state
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        isLoading: false,
    });

    const handleDeleteClick = () => {
        setDeleteDialog({
            open: true,
            isLoading: false,
        });
    };

    const handleDeleteConfirm = () => {
        setDeleteDialog((prev) => ({ ...prev, isLoading: true }));

        router.delete(route("admin.schools.destroy", school.id), {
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

    const getTypeBadgeVariant = (type) => {
        const variants = {
            public: "default",
            private: "secondary",
            international: "outline",
        };
        return variants[type] || "outline";
    };

    const getLevelBadgeVariant = (level) => {
        const variants = {
            primary: "default",
            secondary: "secondary",
            both: "outline",
        };
        return variants[level] || "outline";
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getCapacityColor = (percentage) => {
        if (percentage >= 90) return "text-red-600";
        if (percentage >= 70) return "text-yellow-600";
        return "text-green-600";
    };

    const getCapacityBarColor = (percentage) => {
        if (percentage >= 90) return "bg-red-600";
        if (percentage >= 70) return "bg-yellow-600";
        return "bg-green-600";
    };

    return (
        <AdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href={route("admin.schools.index")}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Schools
                            </Button>
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                {school.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                School Code: {school.code} •{" "}
                                {school.is_active ? "Active" : "Inactive"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Link href={route("admin.schools.edit", school.id)}>
                            <Button variant="outline" size="sm">
                                <Edit className="w-4 h-4 mr-2" />
                                Edit School
                            </Button>
                        </Link>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleDeleteClick}
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`${school.name} - Details`} />

            {/* Delete Confirmation Dialog */}
            <ConfirmationDialog
                open={deleteDialog.open}
                onOpenChange={(open) =>
                    setDeleteDialog((prev) => ({ ...prev, open }))
                }
                title="Delete School"
                message={
                    <div className="space-y-2">
                        <p>
                            Are you sure you want to delete{" "}
                            <strong>"{school.name}"</strong>?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            This action cannot be undone and will permanently
                            delete:
                        </p>
                        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            <li>All school information and settings</li>
                            <li>User accounts associated with this school</li>
                            <li>
                                Student and teacher records (
                                {safeStats.total_users} total users)
                            </li>
                            <li>Academic records and performance data</li>
                            <li>All other related data</li>
                        </ul>
                        <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                            <p className="text-sm font-medium text-red-800 text-center">
                                ⚠️ This will affect {safeStats.total_users}{" "}
                                users and cannot be reversed!
                            </p>
                        </div>
                    </div>
                }
                variant="destructive"
                confirmText="Delete School"
                cancelText="Cancel"
                onConfirm={handleDeleteConfirm}
                isLoading={deleteDialog.isLoading}
            />

            <div className="space-y-6">
                {/* School Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg mr-4">
                                    <Users className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {safeStats.total_users}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Total Users
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 rounded-lg mr-4">
                                    <GraduationCap className="w-6 h-6 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {safeStats.total_students}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Students
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 rounded-lg mr-4">
                                    <UserCheck className="w-6 h-6 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {safeStats.total_teachers}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Teachers
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-orange-100 rounded-lg mr-4">
                                    <Building2 className="w-6 h-6 text-orange-600" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {school.max_students}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Max Capacity
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="overview" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="academic">Academic</TabsTrigger>
                        <TabsTrigger value="staff">Staff & Users</TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* School Information */}
                            <Card className="lg:col-span-2">
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Building2 className="w-5 h-5 mr-2" />
                                        School Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                School Code
                                            </label>
                                            <p className="text-foreground font-semibold">
                                                {school.code}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Status
                                            </label>
                                            <div>
                                                <Badge
                                                    variant={
                                                        school.is_active
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                >
                                                    {school.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                School Type
                                            </label>
                                            <div className="mt-1">
                                                <Badge
                                                    variant={getTypeBadgeVariant(
                                                        school.type
                                                    )}
                                                >
                                                    {school.type
                                                        ?.charAt(0)
                                                        .toUpperCase() +
                                                        school.type?.slice(1) ||
                                                        "N/A"}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Education Level
                                            </label>
                                            <div className="mt-1">
                                                <Badge
                                                    variant={getLevelBadgeVariant(
                                                        school.level
                                                    )}
                                                >
                                                    {school.level
                                                        ?.charAt(0)
                                                        .toUpperCase() +
                                                        school.level?.slice(
                                                            1
                                                        ) || "N/A"}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Establishment Date
                                        </label>
                                        <p className="text-foreground flex items-center mt-1">
                                            <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                                            {formatDate(
                                                school.establishment_date
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Description
                                        </label>
                                        <p className="text-foreground mt-1">
                                            {school.description ||
                                                "No description provided."}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Contact & Capacity */}
                            <div className="space-y-6">
                                {/* Contact Information */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Contact Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center">
                                            <Phone className="w-4 h-4 mr-3 text-muted-foreground" />
                                            <span className="text-foreground">
                                                {school.phone}
                                            </span>
                                        </div>
                                        <div className="flex items-center">
                                            <Mail className="w-4 h-4 mr-3 text-muted-foreground" />
                                            <span className="text-foreground">
                                                {school.email}
                                            </span>
                                        </div>
                                        {school.website && (
                                            <div className="flex items-center">
                                                <Globe className="w-4 h-4 mr-3 text-muted-foreground" />
                                                <a
                                                    href={school.website}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:underline"
                                                >
                                                    {school.website}
                                                </a>
                                            </div>
                                        )}
                                        <div className="flex items-start">
                                            <MapPin className="w-4 h-4 mr-3 text-muted-foreground mt-0.5" />
                                            <span className="text-foreground">
                                                {school.address}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Capacity Overview */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-sm">
                                            Capacity Overview
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-foreground">
                                                    Current Usage
                                                </span>
                                                <span
                                                    className={`font-semibold ${getCapacityColor(
                                                        safeStats.capacity_percentage
                                                    )}`}
                                                >
                                                    {
                                                        safeStats.capacity_percentage
                                                    }
                                                    %
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full ${getCapacityBarColor(
                                                        safeStats.capacity_percentage
                                                    )}`}
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            safeStats.capacity_percentage
                                                        )}%`,
                                                    }}
                                                ></div>
                                            </div>
                                            <div className="flex justify-between text-xs text-muted-foreground">
                                                <span>
                                                    {safeStats.total_students}{" "}
                                                    students
                                                </span>
                                                <span>
                                                    Capacity:{" "}
                                                    {school.max_students}
                                                </span>
                                            </div>
                                            {safeStats.is_at_capacity && (
                                                <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                                                    <p className="text-yellow-800 text-xs text-center">
                                                        School is near or at
                                                        capacity
                                                    </p>
                                                </div>
                                            )}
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
                                    <CardContent className="space-y-2">
                                        <Link
                                            href={route(
                                                "admin.schools.edit",
                                                school.id
                                            )}
                                            className="block"
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="w-full justify-start"
                                            >
                                                <Edit className="w-4 h-4 mr-2" />
                                                Edit School Details
                                            </Button>
                                        </Link>
                                        <Link
                                            href={`/admin/users?school=${school.id}`}
                                            className="block"
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="w-full justify-start"
                                            >
                                                <Users className="w-4 h-4 mr-2" />
                                                Manage School Admin users
                                            </Button>
                                        </Link>
                                        {/* <Link href={`/admin/students?school=${school.id}`} className="block">
                                            <Button variant="outline" size="sm" className="w-full justify-start">
                                                <GraduationCap className="w-4 h-4 mr-2" />
                                                View Students
                                            </Button>
                                        </Link> */}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Academic Tab */}
                    <TabsContent value="academic" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BookOpen className="w-5 h-5 mr-2" />
                                        Academic Settings
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">
                                                    Grading System
                                                </label>
                                                <p className="text-foreground">
                                                    {school.academic_settings
                                                        ?.grading_system ||
                                                        "Percentage"}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">
                                                    Attendance Threshold
                                                </label>
                                                <p className="text-foreground">
                                                    {school.academic_settings
                                                        ?.attendance_threshold ||
                                                        75}
                                                    %
                                                </p>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Exam Weightage
                                            </label>
                                            <p className="text-foreground">
                                                {school.academic_settings
                                                    ?.exam_weightage || 60}
                                                %
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BarChart3 className="w-5 h-5 mr-2" />
                                        Academic Statistics
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                                            <p className="text-2xl font-bold text-blue-600">
                                                {safeStats.total_students}
                                            </p>
                                            <p className="text-sm text-blue-800">
                                                Total Students
                                            </p>
                                        </div>
                                        <div className="text-center p-4 bg-green-50 rounded-lg">
                                            <p className="text-2xl font-bold text-green-600">
                                                {safeStats.total_teachers}
                                            </p>
                                            <p className="text-sm text-green-800">
                                                Teaching Staff
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* Staff & Users Tab */}
                    <TabsContent value="staff" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>User Management</CardTitle>
                                <CardDescription>
                                    Overview of users associated with this
                                    school
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="text-center p-6 border rounded-lg">
                                        <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                                        <p className="text-2xl font-bold text-foreground">
                                            {safeStats.total_users}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Total Users
                                        </p>
                                    </div>
                                    <div className="text-center p-6 border rounded-lg">
                                        <GraduationCap className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                        <p className="text-2xl font-bold text-foreground">
                                            {safeStats.total_students}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Students
                                        </p>
                                    </div>
                                    <div className="text-center p-6 border rounded-lg">
                                        <UserCheck className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                                        <p className="text-2xl font-bold text-foreground">
                                            {safeStats.total_teachers}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Teachers
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <Link
                                        href={`/admin/users?school=${school.id}`}
                                    >
                                        <Button>
                                            <Users className="w-4 h-4 mr-2" />
                                            Manage School Users
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Settings Tab */}
                    <TabsContent value="settings" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Settings className="w-5 h-5 mr-2" />
                                        System Settings
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                School ID
                                            </label>
                                            <p className="text-foreground font-mono">
                                                {school.id}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Created At
                                            </label>
                                            <p className="text-foreground">
                                                {formatDate(school.created_at)}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Last Updated
                                            </label>
                                            <p className="text-foreground">
                                                {formatDate(school.updated_at)}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <CreditCard className="w-5 h-5 mr-2" />
                                        Fee Settings
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Late Fee Percentage
                                            </label>
                                            <p className="text-foreground">
                                                {school.fee_settings
                                                    ?.late_fee_percentage || 5}
                                                %
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Due Date Reminder
                                            </label>
                                            <p className="text-foreground">
                                                {school.fee_settings
                                                    ?.due_date_reminder_days ||
                                                    7}{" "}
                                                days before
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </AdminLayout>
    );
}
