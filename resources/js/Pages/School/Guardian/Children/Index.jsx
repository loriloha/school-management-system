import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    Users,
    BookOpen,
    UserCheck,
    Award,
    Calendar,
    Phone,
    Mail,
    User,
} from "lucide-react";

export default function ChildrenIndex({ children }) {
    const getAttendanceColor = (status) => {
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

    const getAttendanceIcon = (status) => {
        switch (status) {
            case "present":
                return "✓";
            case "absent":
                return "✗";
            case "late":
                return "⏰";
            default:
                return "?";
        }
    };

    // Safe data access helper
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
        const first = child.user.first_name?.[0] || "?";
        const last = child.user.last_name?.[0] || "?";
        return first + last;
    };

    // Get profile image URL or show placeholder
    const getProfileImage = (child) => {
        if (child.user?.profile_img) {
            return `/storage/${child.user.profile_img}`;
        }
        return null;
    };

    // Get class name with section
    const getClassName = (child) => {
        if (!child.class) return "No class assigned";
        if (child.class.section) {
            return `${child.class.name} - ${child.class.section}`;
        }
        return child.class.name;
    };

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    My Children
                </h2>
            }
        >
            <Head title="My Children" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    My Children
                                </h1>
                                <p className="text-white/80 mt-2">
                                    Monitor and manage your children's academic
                                    progress
                                </p>
                            </div>
                            <Users className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Children Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {children.map((child) => (
                        <Card
                            key={child.id}
                            className="hover:shadow-lg transition-shadow duration-300"
                        >
                            <CardContent className="p-6">
                                <div className="flex flex-col items-center text-center space-y-4">
                                    {/* Avatar */}
                                    {getProfileImage(child) ? (
                                        <img
                                            src={getProfileImage(child)}
                                            alt={getChildName(child)}
                                            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white text-xl font-bold">
                                            {getChildInitials(child)}
                                        </div>
                                    )}

                                    {/* Basic Info */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-foreground">
                                            {getChildName(child)}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {getClassName(child)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Grade {child.grade_level}
                                        </p>
                                    </div>

                                    {/* Today's Attendance */}
                                    <div className="w-full">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Today's Attendance:
                                            </span>
                                            {child.attendances &&
                                            child.attendances.length > 0 ? (
                                                <Badge
                                                    variant="outline"
                                                    className={getAttendanceColor(
                                                        child.attendances[0]
                                                            .status
                                                    )}
                                                >
                                                    {getAttendanceIcon(
                                                        child.attendances[0]
                                                            .status
                                                    )}{" "}
                                                    {child.attendances[0].status
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        child.attendances[0].status.slice(
                                                            1
                                                        )}
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="outline"
                                                    className="bg-gray-100 text-gray-800 border-gray-200"
                                                >
                                                    No record
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contact Info */}
                                    <div className="w-full space-y-2 text-xs text-muted-foreground">
                                        <div className="flex items-center justify-between">
                                            <span>Admission No:</span>
                                            <span className="font-mono">
                                                {child.admission_number}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>Enrollment Date:</span>
                                            <span>
                                                {new Date(
                                                    child.enrollment_date
                                                ).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex space-x-2 w-full">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "guardian.children.show",
                                                    { student: child.id }
                                                )}
                                            >
                                                View Details
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "guardian.attendance.student",
                                                    { student: child.id }
                                                )}
                                            >
                                                <UserCheck className="w-4 h-4" />
                                            </Link>
                                        </Button>
                                    </div>

                                    {/* Quick Links */}
                                    <div className="flex justify-around w-full pt-2 border-t border-border">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "guardian.grades.student",
                                                    { student: child.id }
                                                )}
                                            >
                                                <Award className="w-4 h-4" />
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "guardian.assignments.student",
                                                    { student: child.id }
                                                )}
                                            >
                                                <BookOpen className="w-4 h-4" />
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={route(
                                                    "guardian.timetable.student",
                                                    { student: child.id }
                                                )}
                                            >
                                                <Calendar className="w-4 h-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Empty State */}
                {children.length === 0 && (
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
