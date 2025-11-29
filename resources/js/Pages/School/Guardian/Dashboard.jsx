import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    Users,
    Calendar,
    FileText,
    UserCheck,
    CreditCard,
    MessageSquare,
    BookOpen,
    Clock,
    CheckCircle,
    AlertCircle,
} from "lucide-react";

export default function Dashboard({
    stats,
    children,
    todaysSchedules,
    pendingAssignments,
}) {
    const getStatusColor = (status) => {
        switch (status) {
            case "present":
                return "bg-green-100 text-green-800 border-green-200";
            case "absent":
                return "bg-red-100 text-red-800 border-red-200";
            case "late":
                return "bg-yellow-100 text-yellow-800 border-yellow-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "present":
                return <CheckCircle className="w-4 h-4" />;
            case "absent":
                return <AlertCircle className="w-4 h-4" />;
            case "late":
                return <Clock className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    const formatTime = (timeString) => {
        if (!timeString) return "";
        const [hours, minutes] = timeString.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    // Get profile image URL or fallback
    const getProfileImage = (child) => {
        if (child.user && child.user.profile_img) {
            // Handle different possible formats of profile_img
            let imagePath = child.user.profile_img;

            // If it's already a full URL, use it as is
            if (imagePath.startsWith("http") || imagePath.startsWith("https")) {
                return imagePath;
            }

            // If it starts with /storage, it's probably a Laravel storage path
            if (imagePath.startsWith("/storage")) {
                return imagePath;
            }

            // If it's just a filename, prepend the storage path
            if (!imagePath.startsWith("/")) {
                return `/storage/${imagePath}`;
            }

            return imagePath;
        }
        return null;
    };

    // Get child initials
    const getChildInitials = (child) => {
        if (!child.user) return "??";
        const first = child.user.first_name ? child.user.first_name[0] : "?";
        const last = child.user.last_name ? child.user.last_name[0] : "?";
        return first + last;
    };

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Parent Dashboard
                </h2>
            }
        >
            <Head title="Parent Dashboard" />

            {/* Welcome Banner */}
            <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0 mb-6 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                Welcome back!
                            </h1>
                            <p className="text-white/80 mt-2">
                                Monitoring {stats.total_children} children's
                                academic progress.
                            </p>
                            <div className="flex items-center gap-4 mt-4">
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <Users className="h-3 w-3 mr-1" />
                                    {stats.total_children} Children
                                </Badge>
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <FileText className="h-3 w-3 mr-1" />
                                    {
                                        stats.children_with_pending_assignments
                                    }{" "}
                                    Pending Assignments
                                </Badge>
                                <Badge
                                    variant="secondary"
                                    className="bg-white/20 text-white border-0 backdrop-blur-sm"
                                >
                                    <CreditCard className="h-3 w-3 mr-1" />
                                    {stats.upcoming_payments} Payments Due
                                </Badge>
                            </div>
                        </div>
                        <div className="hidden md:block">
                            <Users className="h-16 w-16 text-white opacity-80" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            My Children
                        </CardTitle>
                        <Users className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_children}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Under your care
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pending Assignments
                        </CardTitle>
                        <FileText className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.children_with_pending_assignments}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Across all children
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Attendance Issues
                        </CardTitle>
                        <UserCheck className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.children_with_attendance_issues}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Need attention
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-border hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Unread Messages
                        </CardTitle>
                        <MessageSquare className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.unread_messages}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            From school
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* My Children */}
                <Card className="bg-white border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            My Children
                        </CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("guardian.children.index")}>
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {children.length > 0 ? (
                            <div className="space-y-4">
                                {children.map((child) => {
                                    const profileImage = getProfileImage(child);

                                    return (
                                        <div
                                            key={child.id}
                                            className="flex items-center justify-between p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex items-center space-x-3">
                                                {/* Profile Image or Initials */}
                                                {profileImage ? (
                                                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0">
                                                        <img
                                                            src={profileImage}
                                                            alt={`${child.user.first_name} ${child.user.last_name}`}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                console.error(
                                                                    "Image failed to load:",
                                                                    profileImage
                                                                );
                                                                e.target.style.display =
                                                                    "none";
                                                                // Show fallback initials
                                                                const fallback =
                                                                    e.target.parentElement.querySelector(
                                                                        ".initials-fallback"
                                                                    );
                                                                if (fallback) {
                                                                    fallback.style.display =
                                                                        "flex";
                                                                }
                                                            }}
                                                        />
                                                        {/* Fallback initials that shows if image fails to load */}
                                                        <div className="w-12 h-12 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white font-semibold initials-fallback">
                                                            {getChildInitials(
                                                                child
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="w-12 h-12 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                                                        {getChildInitials(
                                                            child
                                                        )}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-medium text-foreground">
                                                        {child.user.first_name}{" "}
                                                        {child.user.last_name}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {child.class?.name} •
                                                        Grade{" "}
                                                        {child.grade_level}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                {child.attendances &&
                                                child.attendances.length > 0 ? (
                                                    <Badge
                                                        variant="outline"
                                                        className={getStatusColor(
                                                            child.attendances[0]
                                                                .status
                                                        )}
                                                    >
                                                        <span className="flex items-center gap-1">
                                                            {getStatusIcon(
                                                                child
                                                                    .attendances[0]
                                                                    .status
                                                            )}
                                                            {child.attendances[0].status
                                                                .charAt(0)
                                                                .toUpperCase() +
                                                                child.attendances[0].status.slice(
                                                                    1
                                                                )}
                                                        </span>
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="outline"
                                                        className="bg-gray-100 text-gray-800 border-gray-200"
                                                    >
                                                        No record
                                                    </Badge>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    className="mt-2"
                                                >
                                                    <Link
                                                        href={route(
                                                            "guardian.children.show",
                                                            child.id
                                                        )}
                                                    >
                                                        View Details
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No children registered under your account</p>
                                <p className="text-sm mt-2">
                                    Contact school administration to add
                                    children
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pending Assignments */}
                <Card className="bg-white border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Pending Assignments
                        </CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("guardian.assignments.index")}>
                                View All
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {pendingAssignments.length > 0 ? (
                            <div className="space-y-4">
                                {pendingAssignments
                                    .slice(0, 5)
                                    .map((assignment) => {
                                        // Find the child for this assignment to get profile image
                                        const child = children.find(
                                            (c) =>
                                                c.id === assignment.student_id
                                        );

                                        return (
                                            <div
                                                key={assignment.id}
                                                className="flex items-center justify-between p-3 border border-border rounded-lg hover:shadow-md transition-shadow"
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div
                                                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                            assignment.is_submitted
                                                                ? "bg-green-100 text-green-600"
                                                                : new Date(
                                                                      assignment.due_date
                                                                  ) < new Date()
                                                                ? "bg-red-100 text-red-600"
                                                                : "bg-orange-100 text-orange-600"
                                                        }`}
                                                    >
                                                        <FileText className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-medium text-foreground">
                                                            {assignment.title}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {
                                                                assignment.student_name
                                                            }{" "}
                                                            •{" "}
                                                            {assignment.subject}{" "}
                                                            • Due:{" "}
                                                            {
                                                                assignment.due_date
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            assignment.is_submitted
                                                                ? "bg-green-100 text-green-800 border-green-200"
                                                                : new Date(
                                                                      assignment.due_date
                                                                  ) < new Date()
                                                                ? "bg-red-100 text-red-800 border-red-200"
                                                                : "bg-orange-100 text-orange-800 border-orange-200"
                                                        }
                                                    >
                                                        {assignment.is_submitted
                                                            ? "Submitted"
                                                            : "Pending"}
                                                    </Badge>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No pending assignments</p>
                                <p className="text-sm mt-2">
                                    All children are caught up!
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="mt-6 bg-white border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Quick Actions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("guardian.children.index")}>
                                <Users className="h-5 w-5 mb-1" />
                                <span>My Children</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("guardian.attendance.index")}>
                                <UserCheck className="h-5 w-5 mb-1" />
                                <span>Attendance</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("guardian.payments.index")}>
                                <CreditCard className="h-5 w-5 mb-1" />
                                <span>Fee Payments</span>
                            </Link>
                        </Button>

                        <Button
                            variant="outline"
                            className="h-16 flex-col"
                            asChild
                        >
                            <Link href={route("guardian.messages.index")}>
                                <MessageSquare className="h-5 w-5 mb-1" />
                                <span>Messages</span>
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </GuardianLayout>
    );
}
