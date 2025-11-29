import { Head, Link, router } from "@inertiajs/react";
import { useState } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    User,
    Users,
    Edit,
    Trash2,
    Heart,
    Calendar,
    BookOpen,
    Stethoscope,
    Camera,
} from "lucide-react";

export default function Show({ student }) {
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const getStatusVariant = (status) => {
        const variants = {
            active: "default",
            inactive: "secondary",
            graduated: "outline",
            transferred: "destructive",
        };
        return variants[status] || "secondary";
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

    const handleDeleteStudent = () => {
        showConfirmation({
            title: "Delete Student",
            message: `Are you sure you want to delete "${student.user.first_name} ${student.user.last_name}"? This action cannot be undone and all associated data (attendance records, grades, etc.) will be permanently removed.`,
            variant: "destructive",
            confirmText: "Delete Student",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route("school-admin.students.destroy", student.id),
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

    const primaryGuardian =
        student.guardians?.find((g) => g.pivot.is_primary) ||
        student.guardians?.[0];

    const calculateAge = (birthDate) => {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();

        if (
            monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < birth.getDate())
        ) {
            age--;
        }
        return age;
    };

    const calculateEnrollmentDuration = (enrollmentDate) => {
        const today = new Date();
        const enrollment = new Date(enrollmentDate);
        const months =
            (today.getFullYear() - enrollment.getFullYear()) * 12 +
            (today.getMonth() - enrollment.getMonth());
        return months;
    };

    const calculateAttendanceRate = () => {
        if (!student.attendances || student.attendances.length === 0) return 0;
        const presentCount = student.attendances.filter(
            (a) => a.status === "present"
        ).length;
        return Math.round((presentCount / student.attendances.length) * 100);
    };

    const getProfileImageUrl = (user) => {
        if (user?.profile_img) {
            return `/storage/${user.profile_img}`;
        }
        return null;
    };

    const studentProfileImageUrl = getProfileImageUrl(student.user);
    const guardianProfileImageUrl = primaryGuardian
        ? getProfileImageUrl(primaryGuardian.user)
        : null;

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("school-admin.students.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Students
                            </Link>
                        </Button>
                        <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                                {studentProfileImageUrl ? (
                                    <img
                                        src={studentProfileImageUrl}
                                        alt={`${student.user.first_name} ${student.user.last_name}`}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <User className="h-6 w-6 text-foreground" />
                                )}
                            </div>
                            <div>
                                <h2 className="font-semibold text-xl text-foreground leading-tight">
                                    {student.user.first_name}{" "}
                                    {student.user.last_name}
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Student Details • Grade{" "}
                                    {student.grade_level}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={route(
                                    "school-admin.students.edit",
                                    student.id
                                )}
                            >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Student
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteStudent}
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head
                title={`Student - ${student.user.first_name} ${student.user.last_name}`}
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
                {/* Student Information */}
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
                                    <div className="flex items-center space-x-4">
                                        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                                            {studentProfileImageUrl ? (
                                                <img
                                                    src={studentProfileImageUrl}
                                                    alt={`${student.user.first_name} ${student.user.last_name}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Camera className="h-8 w-8 text-muted-foreground" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-lg font-semibold">
                                                {student.user.first_name}{" "}
                                                {student.user.last_name}
                                            </p>
                                            <Badge
                                                variant={getStatusVariant(
                                                    student.status
                                                )}
                                                className="mt-1"
                                            >
                                                {student.status
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    student.status.slice(1)}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Admission Number
                                        </label>
                                        <p className="font-mono">
                                            {student.admission_number}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Grade Level
                                        </label>
                                        <p className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-muted-foreground" />
                                            Grade {student.grade_level}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Contact Information
                                        </label>
                                        <div className="mt-2 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Mail className="w-4 h-4 text-muted-foreground" />
                                                <span>
                                                    {student.user.email}
                                                </span>
                                            </div>
                                            {student.user.phone && (
                                                <div className="flex items-center gap-2">
                                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                                    <span>
                                                        {student.user.phone}
                                                    </span>
                                                </div>
                                            )}
                                            {student.user.address && (
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-muted-foreground" />
                                                    <span>
                                                        {student.user.address}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            <Calendar className="w-4 h-4 inline mr-1" />
                                            Enrollment Date
                                        </label>
                                        <p>
                                            {new Date(
                                                student.enrollment_date
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            <Heart className="w-4 h-4 inline mr-1" />
                                            Birth Date
                                        </label>
                                        <p>
                                            {new Date(
                                                student.birth_date
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Medical Information */}
                    {(student.health_info ||
                        student.blood_group ||
                        student.emergency_contact) && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Stethoscope className="w-5 h-5" />
                                    Medical Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {student.blood_group && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Blood Group
                                        </label>
                                        <p>{student.blood_group}</p>
                                    </div>
                                )}
                                {student.emergency_contact && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Emergency Contact
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-muted-foreground" />
                                            <span>
                                                {student.emergency_contact}
                                            </span>
                                        </div>
                                    </div>
                                )}
                                {student.health_info && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Health Information
                                        </label>
                                        <p className="whitespace-pre-wrap">
                                            {student.health_info}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Guardian Information & Sidebar */}
                <div className="space-y-6">
                    {/* Guardian Information */}
                    {primaryGuardian && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5" />
                                    Primary Guardian
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                                        {guardianProfileImageUrl ? (
                                            <img
                                                src={guardianProfileImageUrl}
                                                alt={`${primaryGuardian.user.first_name} ${primaryGuardian.user.last_name}`}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <User className="h-6 w-6 text-foreground" />
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-semibold">
                                            {primaryGuardian.user.first_name}{" "}
                                            {primaryGuardian.user.last_name}
                                        </p>
                                        <p className="text-sm text-muted-foreground capitalize">
                                            {
                                                primaryGuardian.pivot
                                                    .relationship_to_student
                                            }
                                        </p>
                                    </div>
                                </div>

                                {primaryGuardian.occupation && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Occupation
                                        </label>
                                        <p>{primaryGuardian.occupation}</p>
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Contact
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <Mail className="w-4 h-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {primaryGuardian.user.email}
                                        </span>
                                    </div>
                                    {primaryGuardian.user.phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-muted-foreground" />
                                            <span className="text-sm">
                                                {primaryGuardian.user.phone}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Quick Stats */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Student Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Age
                                </span>
                                <span className="font-medium">
                                    {calculateAge(student.birth_date)} years
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Enrolled For
                                </span>
                                <span className="font-medium">
                                    {calculateEnrollmentDuration(
                                        student.enrollment_date
                                    )}{" "}
                                    months
                                </span>
                            </div>
                            {student.attendances && (
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">
                                        Attendance Rate
                                    </span>
                                    <span className="font-medium">
                                        {calculateAttendanceRate()}%
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                    Guardians
                                </span>
                                <span className="font-medium">
                                    {student.guardians?.length || 0}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Additional Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link
                                    href={route(
                                        "school-admin.students.edit",
                                        student.id
                                    )}
                                >
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Student
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start text-destructive hover:text-destructive"
                                onClick={handleDeleteStudent}
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Student
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </SchoolAdminLayout>
    );
}
