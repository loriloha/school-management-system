import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Calendar, ArrowLeft, Clock, BookOpen, User } from "lucide-react";

export default function TimetableStudent({ child, timetable, days }) {
    const dayNames = {
        monday: "Monday",
        tuesday: "Tuesday",
        wednesday: "Wednesday",
        thursday: "Thursday",
        friday: "Friday",
        saturday: "Saturday",
    };

    // Safe data access helper
    const getChildName = () => {
        if (!child.user) return "Student";
        return child.user.first_name || "Student";
    };

    // Group timetable by day and period
    const groupByDayAndPeriod = (timetableData) => {
        const grouped = {};

        // Initialize empty structure for all days
        days.forEach((day) => {
            grouped[day] = {};
        });

        // Check if timetableData is an array
        if (!Array.isArray(timetableData)) {
            return grouped;
        }

        // Group the data
        timetableData.forEach((item) => {
            if (item && item.day && item.period_id) {
                if (!grouped[item.day]) {
                    grouped[item.day] = {};
                }
                grouped[item.day][item.period_id] = item;
            }
        });

        return grouped;
    };

    const groupedTimetable = groupByDayAndPeriod(timetable);

    // Get unique periods
    const periods = Array.isArray(timetable)
        ? [
              ...new Set(
                  timetable.map((item) => item.period_id).filter(Boolean)
              ),
          ].sort()
        : [];

    // Fixed time formatting function
    const formatTime = (timeString) => {
        if (!timeString) return "";

        try {
            // Handle different time string formats safely
            let hours, minutes;

            if (typeof timeString === "string") {
                // Remove any unexpected characters and split by colon
                const cleanTime = timeString.replace(/[^0-9:]/g, "");
                const timeParts = cleanTime.split(":");

                hours = parseInt(timeParts[0]) || 0;
                minutes = timeParts[1] || "00";

                // Ensure minutes are 2 digits
                if (minutes.length === 1) minutes = "0" + minutes;
                if (minutes.length > 2) minutes = minutes.substring(0, 2);
            } else {
                return "";
            }

            // Convert to 12-hour format
            const period = hours >= 12 ? "PM" : "AM";
            const displayHours = hours % 12 || 12;

            return `${displayHours}:${minutes} ${period}`;
        } catch (error) {
            console.error(
                "Error formatting time:",
                error,
                "Time string:",
                timeString
            );
            return "";
        }
    };

    // Alternative simple time formatter
    const formatTimeSimple = (timeString) => {
        if (!timeString) return "";

        try {
            // Extract hours and minutes using regex
            const timeMatch = timeString.toString().match(/(\d{1,2}):(\d{2})/);
            if (!timeMatch) return "";

            let hours = parseInt(timeMatch[1]);
            const minutes = timeMatch[2];

            const period = hours >= 12 ? "PM" : "AM";
            hours = hours % 12 || 12;

            return `${hours}:${minutes} ${period}`;
        } catch (error) {
            return "";
        }
    };

    // Get today's classes
    const getTodaysClasses = () => {
        if (!Array.isArray(timetable)) return [];

        const today = new Date()
            .toLocaleDateString("en-US", { weekday: "long" })
            .toLowerCase();
        return timetable
            .filter((item) => item.day === today)
            .sort((a, b) => {
                if (!a.period || !b.period) return 0;
                return (a.period.start_time || "").localeCompare(
                    b.period.start_time || ""
                );
            });
    };

    const todaysClasses = getTodaysClasses();

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.timetable.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Timetables
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                {getChildName()}'s Class Schedule
                            </h2>
                            <p className="text-sm text-gray-600">
                                {child.class?.name || "No Class"} • Weekly
                                timetable
                            </p>
                        </div>
                    </div>
                    <Button variant="outline">
                        <Calendar className="w-4 h-4 mr-2" />
                        This Week
                    </Button>
                </div>
            }
        >
            <Head title={`${getChildName()}'s Timetable`} />

            <div className="space-y-6">
                {/* Timetable Overview */}
                <Card>
                    <CardHeader>
                        <CardTitle>Weekly Schedule</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {timetable && timetable.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr>
                                            <th className="border p-3 bg-gray-50 font-semibold">
                                                Time
                                            </th>
                                            {days.map((day) => (
                                                <th
                                                    key={day}
                                                    className="border p-3 bg-gray-50 font-semibold text-center"
                                                >
                                                    {dayNames[day]}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {periods.map((periodId) => {
                                            // Find any period to get time info
                                            const periodSample = timetable.find(
                                                (item) =>
                                                    item.period_id === periodId
                                            );
                                            const period = periodSample?.period;

                                            return (
                                                <tr key={periodId}>
                                                    <td className="border p-3 bg-gray-50 text-sm font-medium">
                                                        {period ? (
                                                            <>
                                                                <div>
                                                                    {formatTimeSimple(
                                                                        period.start_time
                                                                    )}
                                                                </div>
                                                                <div className="text-muted-foreground text-xs">
                                                                    to
                                                                </div>
                                                                <div>
                                                                    {formatTimeSimple(
                                                                        period.end_time
                                                                    )}
                                                                </div>
                                                            </>
                                                        ) : (
                                                            "N/A"
                                                        )}
                                                    </td>
                                                    {days.map((day) => {
                                                        const slot =
                                                            groupedTimetable[
                                                                day
                                                            ]?.[periodId];
                                                        return (
                                                            <td
                                                                key={`${day}-${periodId}`}
                                                                className="border p-3"
                                                            >
                                                                {slot ? (
                                                                    <div className="text-center">
                                                                        <div className="font-semibold text-sm">
                                                                            {slot
                                                                                .subject
                                                                                ?.name ||
                                                                                "Unknown Subject"}
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground mt-1">
                                                                            {slot
                                                                                .teacher
                                                                                ?.user
                                                                                ?.first_name ||
                                                                                ""}{" "}
                                                                            {slot
                                                                                .teacher
                                                                                ?.user
                                                                                ?.last_name ||
                                                                                ""}
                                                                        </div>
                                                                        {slot.room && (
                                                                            <Badge
                                                                                variant="outline"
                                                                                className="mt-1 text-xs"
                                                                            >
                                                                                {
                                                                                    slot.room
                                                                                }
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <div className="text-center text-muted-foreground text-sm">
                                                                        -
                                                                    </div>
                                                                )}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground">
                                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                                <h3 className="text-lg font-semibold mb-2">
                                    No Timetable Available
                                </h3>
                                <p className="mb-4">
                                    No timetable has been set for this class
                                    yet.
                                </p>
                                <Button asChild>
                                    <Link
                                        href={route("guardian.timetable.index")}
                                    >
                                        Back to Timetables
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Today's Schedule */}
                {todaysClasses.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Today's Classes
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {todaysClasses.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between p-3 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                                <BookOpen className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-semibold">
                                                    {item.subject?.name ||
                                                        "Unknown Subject"}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {item.teacher?.user
                                                        ?.first_name || ""}{" "}
                                                    {item.teacher?.user
                                                        ?.last_name || ""}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-medium">
                                                {formatTimeSimple(
                                                    item.period?.start_time
                                                )}{" "}
                                                -{" "}
                                                {formatTimeSimple(
                                                    item.period?.end_time
                                                )}
                                            </p>
                                            {item.room && (
                                                <Badge
                                                    variant="outline"
                                                    className="mt-1"
                                                >
                                                    Room {item.room}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Action Buttons */}
                <div className="flex justify-between">
                    <Button variant="outline" asChild>
                        <Link href={route("guardian.children.show", child.id)}>
                            Back to Child Profile
                        </Link>
                    </Button>
                    <Button variant="outline">
                        <Calendar className="w-4 h-4 mr-2" />
                        Download Timetable
                    </Button>
                </div>
            </div>
        </GuardianLayout>
    );
}
