import { Head, Link, router } from "@inertiajs/react";
import { useState } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    ArrowLeft,
    Edit,
    Trash2,
    User,
    GraduationCap,
    Briefcase,
    Calendar,
    Mail,
    Phone,
    MapPin,
    BookOpen,
    FileText,
    Star,
    Clock,
} from "lucide-react";

export default function Show({ teacher }) {
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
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

    const handleDeleteTeacher = () => {
        showConfirmation({
            title: "Delete Teacher",
            message: `Are you sure you want to delete "${
                teacher.user?.first_name || "N/A"
            } ${
                teacher.user?.last_name || ""
            }"? This action cannot be undone and all associated data will be permanently removed.`,
            variant: "destructive",
            confirmText: "Delete Teacher",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route("school-admin.teachers.destroy", teacher.id),
                    {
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
                    }
                );
            },
        });
    };

    const getStatusVariant = (status) => {
        const variants = {
            active: "default",
            inactive: "secondary",
            on_leave: "outline",
            terminated: "destructive",
        };
        return variants[status] || "secondary";
    };

    const getEmploymentTypeVariant = (type) => {
        const variants = {
            full_time: "default",
            part_time: "secondary",
            contract: "outline",
            substitute: "destructive",
        };
        return variants[type] || "secondary";
    };

    const getProficiencyVariant = (level) => {
        const variants = {
            beginner: "secondary",
            intermediate: "default",
            advanced: "outline",
            expert: "destructive",
        };
        return variants[level] || "secondary";
    };

    const getProficiencyLabel = (level) => {
        const labels = {
            beginner: "Beginner",
            intermediate: "Intermediate",
            advanced: "Advanced",
            expert: "Expert",
        };
        return labels[level] || level || "Not specified";
    };

    const getProfileImageUrl = () => {
        if (teacher.user?.profile_img) {
            return `/storage/${teacher.user.profile_img}`;
        }
        return null;
    };

    const formatSalary = (salary) => {
        if (!salary) return "Not set";
        return `${Number(salary).toLocaleString()} Birr`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getQualificationLabel = (qualification) => {
        const qualifications = {
            diploma: "Diploma",
            bachelors: "Bachelor's Degree",
            masters: "Master's Degree",
            phd: "PhD",
            certificate: "Certificate",
        };
        return qualifications[qualification] || qualification || "N/A";
    };

    // Get subjects from the teacher_subject relationship with pivot data
    const subjectsTaught = teacher.subjects || [];

    return (
        <SchoolAdminLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("school-admin.teachers.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Teachers
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Teacher Details
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                View and manage teacher information
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={route(
                                    "school-admin.teachers.edit",
                                    teacher.id
                                )}
                            >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleDeleteTeacher}
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head
                title={`Teacher - ${teacher.user?.first_name} ${teacher.user?.last_name}`}
            />

            {/* Confirmation Dialog */}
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Profile and Contact */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Full Name
                                        </label>
                                        <p className="text-lg font-semibold">
                                            {teacher.user?.first_name || "N/A"}{" "}
                                            {teacher.user?.last_name || ""}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Gender
                                        </label>
                                        <p className="capitalize">
                                            {teacher.user?.gender || "N/A"}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Employee ID
                                        </label>
                                        <p className="font-mono">
                                            {teacher.employee_id || "N/A"}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Email Address
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4 text-muted-foreground" />
                                            <p>
                                                {teacher.user?.email || "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Phone Number
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-muted-foreground" />
                                            <p>
                                                {teacher.user?.phone || "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Address
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-muted-foreground" />
                                            <p>
                                                {teacher.user?.address || "N/A"}
                                            </p>
                                        </div>
                                    </div>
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
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Qualification
                                        </label>
                                        <p>
                                            {getQualificationLabel(
                                                teacher.qualification
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Specialization
                                        </label>
                                        <p>{teacher.specialization || "N/A"}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Years of Experience
                                        </label>
                                        <p>
                                            {teacher.years_of_experience || 0}{" "}
                                            years
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Subjects Taught
                                        </label>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {subjectsTaught.length > 0 ? (
                                                subjectsTaught.map(
                                                    (subject) => (
                                                        <Badge
                                                            key={subject.id}
                                                            variant="secondary"
                                                        >
                                                            {subject.name}{" "}
                                                            {subject.code &&
                                                                `(${subject.code})`}
                                                        </Badge>
                                                    )
                                                )
                                            ) : (
                                                <p className="text-muted-foreground">
                                                    No subjects assigned
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Subjects with Proficiency and Experience */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Subjects & Expertise
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {subjectsTaught.length > 0 ? (
                                <div className="space-y-4">
                                    {subjectsTaught.map((subject) => (
                                        <div
                                            key={subject.id}
                                            className="p-4 border rounded-lg bg-muted/50"
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <h4 className="font-semibold text-lg">
                                                        {subject.name}
                                                        {subject.code && (
                                                            <span className="text-sm text-muted-foreground ml-2">
                                                                ({subject.code})
                                                            </span>
                                                        )}
                                                    </h4>
                                                    {subject.description && (
                                                        <p className="text-sm text-muted-foreground mt-1">
                                                            {
                                                                subject.description
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Star className="w-4 h-4 text-yellow-500" />
                                                        <span className="font-medium">
                                                            Proficiency Level:
                                                        </span>
                                                    </div>
                                                    <Badge
                                                        variant={getProficiencyVariant(
                                                            subject.pivot
                                                                ?.proficiency_level
                                                        )}
                                                    >
                                                        {getProficiencyLabel(
                                                            subject.pivot
                                                                ?.proficiency_level
                                                        )}
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Clock className="w-4 h-4 text-blue-500" />
                                                        <span className="font-medium">
                                                            Experience:
                                                        </span>
                                                    </div>
                                                    <span className="text-sm font-medium">
                                                        {subject.pivot
                                                            ?.years_experience ||
                                                            0}{" "}
                                                        years
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                                    <p className="text-muted-foreground">
                                        No subjects assigned to this teacher
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="mt-3"
                                        asChild
                                    >
                                        <Link
                                            href={route(
                                                "school-admin.teachers.edit",
                                                teacher.id
                                            )}
                                        >
                                            Assign Subjects
                                        </Link>
                                    </Button>
                                </div>
                            )}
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
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Employment Type
                                        </label>
                                        <div>
                                            <Badge
                                                variant={getEmploymentTypeVariant(
                                                    teacher.employment_type
                                                )}
                                            >
                                                {teacher.employment_type
                                                    ? teacher.employment_type
                                                          .replace("_", " ")
                                                          .toUpperCase()
                                                    : "N/A"}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Joining Date
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-muted-foreground" />
                                            <p>
                                                {formatDate(
                                                    teacher.joining_date
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Salary
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <p>
                                                {formatSalary(teacher.salary)}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Status
                                        </label>
                                        <div>
                                            <Badge
                                                variant={getStatusVariant(
                                                    teacher.status
                                                )}
                                            >
                                                {teacher.status
                                                    ? teacher.status
                                                          .replace("_", " ")
                                                          .toUpperCase()
                                                    : "N/A"}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Additional Notes */}
                    {teacher.notes && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5" />
                                    Additional Notes
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm whitespace-pre-wrap">
                                    {teacher.notes}
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Column - Profile Summary */}
                <div className="space-y-6">
                    {/* Profile Summary */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="relative">
                                    <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center overflow-hidden border-4 border-background shadow-lg">
                                        {getProfileImageUrl() ? (
                                            <img
                                                src={getProfileImageUrl()}
                                                alt={`${teacher.user?.first_name} ${teacher.user?.last_name}`}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <User className="w-12 h-12 text-muted-foreground" />
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold">
                                        {teacher.user?.first_name || "N/A"}{" "}
                                        {teacher.user?.last_name || ""}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {teacher.specialization || "Teacher"}
                                    </p>
                                    <Badge
                                        variant={getStatusVariant(
                                            teacher.status
                                        )}
                                        className="mt-2"
                                    >
                                        {teacher.status
                                            ? teacher.status
                                                  .replace("_", " ")
                                                  .toUpperCase()
                                            : "N/A"}
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Stats */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Quick Stats
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Classes Assigned
                                </span>
                                <Badge variant="outline">
                                    {teacher.classes?.length || 0}
                                </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Subjects Teaching
                                </span>
                                <Badge variant="outline">
                                    {subjectsTaught.length || 0}
                                </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Total Experience
                                </span>
                                <span className="text-sm font-medium">
                                    {teacher.years_of_experience || 0} years
                                </span>
                            </div>
                            {subjectsTaught.length > 0 && (
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Highest Proficiency
                                    </span>
                                    <Badge
                                        variant={getProficiencyVariant(
                                            subjectsTaught.reduce(
                                                (highest, subject) => {
                                                    const levels = {
                                                        beginner: 1,
                                                        intermediate: 2,
                                                        advanced: 3,
                                                        expert: 4,
                                                    };
                                                    const currentLevel =
                                                        levels[
                                                            subject.pivot
                                                                ?.proficiency_level
                                                        ] || 0;
                                                    const highestLevel =
                                                        levels[highest] || 0;
                                                    return currentLevel >
                                                        highestLevel
                                                        ? subject.pivot
                                                              ?.proficiency_level
                                                        : highest;
                                                },
                                                "beginner"
                                            )
                                        )}
                                    >
                                        {getProficiencyLabel(
                                            subjectsTaught.reduce(
                                                (highest, subject) => {
                                                    const levels = {
                                                        beginner: 1,
                                                        intermediate: 2,
                                                        advanced: 3,
                                                        expert: 4,
                                                    };
                                                    const currentLevel =
                                                        levels[
                                                            subject.pivot
                                                                ?.proficiency_level
                                                        ] || 0;
                                                    const highestLevel =
                                                        levels[highest] || 0;
                                                    return currentLevel >
                                                        highestLevel
                                                        ? subject.pivot
                                                              ?.proficiency_level
                                                        : highest;
                                                },
                                                "beginder"
                                            )
                                        )}
                                    </Badge>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Account Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                Account Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">
                                    Employee ID
                                </label>
                                <p className="text-sm font-mono">
                                    {teacher.employee_id || "N/A"}
                                </p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">
                                    Email
                                </label>
                                <p className="text-sm truncate">
                                    {teacher.user?.email || "N/A"}
                                </p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">
                                    Account Status
                                </label>
                                <div>
                                    <Badge
                                        variant={
                                            teacher.user?.is_active
                                                ? "default"
                                                : "secondary"
                                        }
                                    >
                                        {teacher.user?.is_active
                                            ? "ACTIVE"
                                            : "INACTIVE"}
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </SchoolAdminLayout>
    );
}
