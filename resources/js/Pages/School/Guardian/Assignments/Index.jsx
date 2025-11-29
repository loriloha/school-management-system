import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    FileText,
    Users,
    Calendar,
    AlertTriangle,
    CheckCircle,
} from "lucide-react";

export default function AssignmentsIndex({ children, pendingAssignments }) {
    const getStatusColor = (assignment) => {
        if (assignment.is_submitted) {
            return assignment.submission_status === "graded"
                ? "bg-green-100 text-green-800 border-green-200"
                : "bg-blue-100 text-blue-800 border-blue-200";
        }
        return new Date(assignment.due_date) < new Date()
            ? "bg-red-100 text-red-800 border-red-200"
            : "bg-orange-100 text-orange-800 border-orange-200";
    };

    const getStatusText = (assignment) => {
        if (assignment.is_submitted) {
            return assignment.submission_status === "graded"
                ? `Graded: ${assignment.grade}`
                : "Submitted";
        }
        return new Date(assignment.due_date) < new Date()
            ? "Overdue"
            : "Pending";
    };

    // Safe data access helpers
    const getChildName = (child) => {
        if (!child.user) return "Unknown Student";
        return (
            `${child.user.first_name || ""} ${
                child.user.last_name || ""
            }`.trim() || "Unknown Student"
        );
    };

    const getChildInitials = (child) => {
        if (!child.user) return "??";
        const first = child.user.first_name ? child.user.first_name[0] : "?";
        const last = child.user.last_name ? child.user.last_name[0] : "?";
        return first + last;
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

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Children Assignments
                </h2>
            }
        >
            <Head title="Children Assignments" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Assignments & Homework
                                </h1>
                                <p className="text-white/80 mt-2">
                                    Track your children's assignments,
                                    deadlines, and submissions
                                </p>
                            </div>
                            <FileText className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Pending Assignments */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-orange-500" />
                            Pending Assignments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {pendingAssignments && pendingAssignments.length > 0 ? (
                            <div className="space-y-4">
                                {pendingAssignments.map((assignment) => {
                                    // Find the child for this assignment to get profile image
                                    const child = children
                                        ? children.find(
                                              (c) =>
                                                  c.id === assignment.student_id
                                          )
                                        : null;

                                    return (
                                        <div
                                            key={assignment.id}
                                            className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex items-center space-x-4">
                                                <div className="flex items-center space-x-4">
                                                    <div
                                                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                                            assignment.is_submitted
                                                                ? "bg-green-100 text-green-600"
                                                                : new Date(
                                                                      assignment.due_date
                                                                  ) < new Date()
                                                                ? "bg-red-100 text-red-600"
                                                                : "bg-orange-100 text-orange-600"
                                                        }`}
                                                    >
                                                        <FileText className="h-6 w-6" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold">
                                                            {assignment.title}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {
                                                                assignment.student_name
                                                            }{" "}
                                                            •{" "}
                                                            {assignment.subject}{" "}
                                                            •{" "}
                                                            {assignment.teacher}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            Due:{" "}
                                                            {
                                                                assignment.due_date
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <Badge
                                                    className={getStatusColor(
                                                        assignment
                                                    )}
                                                >
                                                    {getStatusText(assignment)}
                                                </Badge>
                                                {assignment.student_id && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-2"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={route(
                                                                "guardian.assignments.student",
                                                                {
                                                                    student:
                                                                        assignment.student_id,
                                                                }
                                                            )}
                                                        >
                                                            View Details
                                                        </Link>
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No pending assignments</p>
                                <p className="text-sm mt-2">
                                    All children are caught up with their work!
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Children Assignments Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {children &&
                        children.map((child) => {
                            const profileImage = getProfileImage(child);

                            return (
                                <Card
                                    key={child.id}
                                    className="hover:shadow-lg transition-shadow"
                                >
                                    <CardContent className="p-6">
                                        <div className="flex items-center space-x-4 mb-4">
                                            {/* Profile Image or Initials */}
                                            {profileImage ? (
                                                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0">
                                                    <img
                                                        src={profileImage}
                                                        alt={getChildName(
                                                            child
                                                        )}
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
                                                    <div className="w-16 h-16 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full items-center justify-center text-white text-lg font-bold hidden initials-fallback">
                                                        {getChildInitials(
                                                            child
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-16 h-16 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                                                    {getChildInitials(child)}
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-semibold truncate">
                                                    {getChildName(child)}
                                                </h3>
                                                <p className="text-muted-foreground truncate">
                                                    {child.class || "No Class"}{" "}
                                                    • Grade{" "}
                                                    {child.grade_level || "N/A"}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Assignment Stats */}
                                        <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                                            <div className="p-3 border rounded-lg">
                                                <div className="text-2xl font-bold text-orange-600">
                                                    {child.pending_count || 0}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    Pending
                                                </p>
                                            </div>
                                            <div className="p-3 border rounded-lg">
                                                <div className="text-2xl font-bold text-green-600">
                                                    {child.submitted_count || 0}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    Submitted
                                                </p>
                                            </div>
                                            <div className="p-3 border rounded-lg">
                                                <div className="text-2xl font-bold text-blue-600">
                                                    {child.graded_count || 0}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    Graded
                                                </p>
                                            </div>
                                        </div>

                                        <Button className="w-full" asChild>
                                            <Link
                                                href={route(
                                                    "guardian.assignments.student",
                                                    { student: child.id }
                                                )}
                                            >
                                                <FileText className="w-4 h-4 mr-2" />
                                                View All Assignments
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                </div>

                {/* Empty State */}
                {(!children || children.length === 0) && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                                No Children Found
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                There are no children registered under your
                                account yet.
                            </p>
                            <Button asChild>
                                <Link href={route("guardian.dashboard")}>
                                    Back to Dashboard
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </GuardianLayout>
    );
}
