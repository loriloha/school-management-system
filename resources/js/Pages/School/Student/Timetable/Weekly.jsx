import StudentLayout from "@/Layouts/StudentLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Calendar, Clock, MapPin } from "lucide-react";

export default function TimetableWeekly({ timetable, class: classData }) {
    const days = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
    ];
    const dayNames = {
        monday: "Monday",
        tuesday: "Tuesday",
        wednesday: "Wednesday",
        thursday: "Thursday",
        friday: "Friday",
        saturday: "Saturday",
    };

    const formatTime = (timeString) => {
        if (!timeString) return "";
        const [hours, minutes] = timeString.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    // Safe data access
    const safeTimetable = timetable || {};
    const safeClassData = classData || { name: "No Class" };

    // Get all unique periods across all days
    const allPeriods = new Set();
    Object.values(safeTimetable).forEach((dayPeriods) => {
        if (dayPeriods && typeof dayPeriods === "object") {
            Object.keys(dayPeriods).forEach((periodId) => {
                allPeriods.add(periodId);
            });
        }
    });

    const sortedPeriods = Array.from(allPeriods).sort(
        (a, b) => parseInt(a) - parseInt(b)
    );

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Weekly Timetable
                </h2>
            }
        >
            <Head title="Weekly Timetable" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Weekly Timetable
                        </h1>
                        <p className="text-gray-600">
                            Class: {safeClassData.name}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route("student.timetable.index")}>
                                Grid View
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={route("student.timetable.daily")}>
                                Daily View
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Weekly Timetable */}
                <Card>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr>
                                        <th className="border p-4 bg-gray-50 font-semibold text-left">
                                            Period
                                        </th>
                                        {days.map((day) => (
                                            <th
                                                key={day}
                                                className="border p-4 bg-gray-50 font-semibold text-center capitalize min-w-40"
                                            >
                                                {dayNames[day]}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedPeriods.map((periodId) => (
                                        <tr
                                            key={periodId}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="border p-4 font-medium bg-gray-50">
                                                Period {periodId}
                                            </td>
                                            {days.map((day) => {
                                                const periodData =
                                                    safeTimetable[day]?.[
                                                        periodId
                                                    ];
                                                return (
                                                    <td
                                                        key={`${day}-${periodId}`}
                                                        className="border p-4"
                                                    >
                                                        {periodData ? (
                                                            <div className="space-y-2">
                                                                <div className="font-semibold text-sm">
                                                                    {periodData
                                                                        .subject
                                                                        ?.name ||
                                                                        "No Subject"}
                                                                </div>
                                                                <div className="text-xs text-gray-600">
                                                                    {periodData
                                                                        .teacher
                                                                        ?.user
                                                                        ?.first_name ||
                                                                        ""}{" "}
                                                                    {periodData
                                                                        .teacher
                                                                        ?.user
                                                                        ?.last_name ||
                                                                        ""}
                                                                </div>
                                                                {periodData.room && (
                                                                    <div className="flex items-center text-xs text-gray-500">
                                                                        <MapPin className="h-3 w-3 mr-1" />
                                                                        {
                                                                            periodData.room
                                                                        }
                                                                    </div>
                                                                )}
                                                                <div className="flex items-center text-xs text-gray-500">
                                                                    <Clock className="h-3 w-3 mr-1" />
                                                                    {formatTime(
                                                                        periodData
                                                                            .period
                                                                            ?.start_time
                                                                    )}{" "}
                                                                    -{" "}
                                                                    {formatTime(
                                                                        periodData
                                                                            .period
                                                                            ?.end_time
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="text-gray-400 text-sm text-center">
                                                                -
                                                            </div>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Legend */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-4">
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={route("student.timetable.daily", {
                                        day: new Date()
                                            .toLocaleString("en-us", {
                                                weekday: "long",
                                            })
                                            .toLowerCase(),
                                    })}
                                >
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Today's Schedule
                                </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route("student.timetable.index")}>
                                    Grid View
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
