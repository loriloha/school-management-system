import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Calendar, Users, Clock, BookOpen, User } from "lucide-react";

export default function TimetableIndex({ children }) {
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
        const first = child.user.first_name?.[0] || "?";
        const last = child.user.last_name?.[0] || "?";
        return first + last;
    };

    // Get profile image URL or fallback
    const getProfileImage = (child) => {
        if (child.user?.profile_img) {
            return `/storage/${child.user.profile_img}`;
        }
        return null;
    };

    // Format time for display - fixed version
    const formatTime = (timeString) => {
        if (!timeString) return "";

        try {
            // Handle different time string formats
            let timeParts;

            // If time is in HH:MM:SS format
            if (timeString.includes(":")) {
                timeParts = timeString.split(":");
            }
            // If time is in a different format, try to parse it
            else {
                // Try to create a date from the time string
                const time = new Date(`1970-01-01T${timeString}Z`);
                if (!isNaN(time.getTime())) {
                    return time.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                    });
                }
                return "";
            }

            // Extract hours and minutes
            let hours = parseInt(timeParts[0]);
            const minutes = timeParts[1];

            // Handle 24-hour format
            const period = hours >= 12 ? "PM" : "AM";
            hours = hours % 12 || 12; // Convert to 12-hour format

            return `${hours}:${minutes} ${period}`;
        } catch (error) {
            console.error("Error formatting time:", error);
            return "";
        }
    };

    // Alternative simpler time formatting
    const formatTimeSimple = (timeString) => {
        if (!timeString) return "";

        // Remove seconds if present and format
        const timeWithoutSeconds = timeString.split(":").slice(0, 2).join(":");
        const [hours, minutes] = timeWithoutSeconds.split(":");

        const hour = parseInt(hours);
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;

        return `${displayHour}:${minutes} ${period}`;
    };

    // Get current day name
    const getCurrentDay = () => {
        return new Date().toLocaleDateString("en-US", { weekday: "long" });
    };

    // Get next class for a child
    const getNextClass = (child) => {
        if (!child.todays_classes || child.todays_classes.length === 0) {
            return null;
        }

        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 8); // Get current time in HH:MM:SS format

        // Find the next class that hasn't started yet
        const nextClass = child.todays_classes.find(
            (classItem) => classItem.start_time > currentTime
        );

        return (
            nextClass || child.todays_classes[child.todays_classes.length - 1]
        );
    };

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Children Timetables
                </h2>
            }
        >
            <Head title="Children Timetables" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Class Schedules
                                </h1>
                                <p className="text-white/80 mt-2">
                                    View your children's weekly class schedules
                                    and timetables
                                </p>
                            </div>
                            <Calendar className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Children Timetables */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {children &&
                        children.map((child) => {
                            const nextClass = getNextClass(child);
                            const currentDay = getCurrentDay();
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
                                                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200">
                                                    <img
                                                        src={profileImage}
                                                        alt={getChildName(
                                                            child
                                                        )}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="w-16 h-16 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white text-lg font-bold">
                                                    {getChildInitials(child)}
                                                </div>
                                            )}
                                            <div>
                                                <h3 className="text-xl font-semibold">
                                                    {getChildName(child)}
                                                </h3>
                                                <p className="text-muted-foreground">
                                                    {child.class || "No Class"}{" "}
                                                    • Grade{" "}
                                                    {child.grade_level || "N/A"}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Timetable Summary */}
                                        <div className="space-y-3 mb-4">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">
                                                    Classes per week:
                                                </span>
                                                <Badge variant="outline">
                                                    {child.total_periods || 0}
                                                </Badge>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">
                                                    Subjects:
                                                </span>
                                                <Badge variant="outline">
                                                    {child.total_subjects || 0}
                                                </Badge>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">
                                                    Current day:
                                                </span>
                                                <Badge variant="outline">
                                                    {currentDay}
                                                </Badge>
                                            </div>
                                            {nextClass && (
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-muted-foreground">
                                                        Next class:
                                                    </span>
                                                    <Badge
                                                        variant="outline"
                                                        className="bg-green-100 text-green-800"
                                                    >
                                                        {nextClass.subject} -{" "}
                                                        {formatTimeSimple(
                                                            nextClass.start_time
                                                        )}
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>

                                        {/* Today's Classes Preview */}
                                        {child.todays_classes &&
                                        child.todays_classes.length > 0 ? (
                                            <div className="mb-4">
                                                <h4 className="font-semibold mb-2 text-sm">
                                                    Today's Classes
                                                </h4>
                                                <div className="space-y-2">
                                                    {child.todays_classes
                                                        .slice(0, 3)
                                                        .map(
                                                            (
                                                                classItem,
                                                                index
                                                            ) => (
                                                                <div
                                                                    key={index}
                                                                    className="flex justify-between items-center text-sm p-2 border rounded"
                                                                >
                                                                    <div className="flex items-center space-x-2">
                                                                        <Clock className="h-3 w-3 text-muted-foreground" />
                                                                        <span>
                                                                            {
                                                                                classItem.subject
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-muted-foreground">
                                                                        {formatTimeSimple(
                                                                            classItem.start_time
                                                                        )}
                                                                    </span>
                                                                </div>
                                                            )
                                                        )}
                                                    {child.todays_classes
                                                        .length > 3 && (
                                                        <div className="text-center text-xs text-muted-foreground pt-2">
                                                            +
                                                            {child
                                                                .todays_classes
                                                                .length -
                                                                3}{" "}
                                                            more classes today
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="mb-4 text-center py-4 text-muted-foreground border rounded">
                                                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                <p className="text-sm">
                                                    No classes scheduled for
                                                    today
                                                </p>
                                            </div>
                                        )}

                                        <Button className="w-full" asChild>
                                            <Link
                                                href={route(
                                                    "guardian.timetable.student",
                                                    child.id
                                                )}
                                            >
                                                <Calendar className="w-4 h-4 mr-2" />
                                                View Full Timetable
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
