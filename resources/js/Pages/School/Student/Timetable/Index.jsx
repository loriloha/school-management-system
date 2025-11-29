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

export default function TimetableIndex({ timetable, days, class: classData }) {
    const formatTime = (timeString) => {
        if (!timeString) return "";
        const [hours, minutes] = timeString.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const getDayColor = (day) => {
        const today = new Date()
            .toLocaleString("en-us", { weekday: "long" })
            .toLowerCase();
        return day === today ? "bg-blue-50 border-blue-200" : "bg-white";
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Class Timetable
                </h2>
            }
        >
            <Head title="Class Timetable" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Weekly Timetable
                        </h1>
                        <p className="text-gray-600">Class: {classData.name}</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route("student.timetable.weekly")}>
                                <Calendar className="h-4 w-4 mr-2" />
                                Weekly View
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={route("student.timetable.daily")}>
                                <Clock className="h-4 w-4 mr-2" />
                                Daily View
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Timetable */}
                <Card>
                    <CardContent className="p-6">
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
                                                className="border p-3 bg-gray-50 font-semibold capitalize"
                                            >
                                                {day}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Get all unique periods */}
                                    {Array.from(new Array(8)).map(
                                        (_, periodIndex) => {
                                            const periodNumber =
                                                periodIndex + 1;
                                            return (
                                                <tr key={periodNumber}>
                                                    <td className="border p-3 text-sm font-medium bg-gray-50">
                                                        Period {periodNumber}
                                                    </td>
                                                    {days.map((day) => {
                                                        const dayTimetable =
                                                            timetable[day] ||
                                                            [];
                                                        const periodClass =
                                                            dayTimetable.find(
                                                                (item) =>
                                                                    item.period
                                                                        .period_number ===
                                                                    periodNumber
                                                            );

                                                        return (
                                                            <td
                                                                key={`${day}-${periodNumber}`}
                                                                className={`border p-3 ${getDayColor(
                                                                    day
                                                                )}`}
                                                            >
                                                                {periodClass ? (
                                                                    <div className="space-y-1">
                                                                        <div className="font-medium text-sm">
                                                                            {
                                                                                periodClass
                                                                                    .subject
                                                                                    .name
                                                                            }
                                                                        </div>
                                                                        <div className="text-xs text-gray-600">
                                                                            {
                                                                                periodClass
                                                                                    .teacher
                                                                                    .user
                                                                                    .first_name
                                                                            }{" "}
                                                                            {
                                                                                periodClass
                                                                                    .teacher
                                                                                    .user
                                                                                    .last_name
                                                                            }
                                                                        </div>
                                                                        {periodClass.room && (
                                                                            <div className="flex items-center text-xs text-gray-500">
                                                                                <MapPin className="h-3 w-3 mr-1" />
                                                                                {
                                                                                    periodClass.room
                                                                                }
                                                                            </div>
                                                                        )}
                                                                        <div className="flex items-center text-xs text-gray-500">
                                                                            <Clock className="h-3 w-3 mr-1" />
                                                                            {formatTime(
                                                                                periodClass
                                                                                    .period
                                                                                    .start_time
                                                                            )}{" "}
                                                                            -{" "}
                                                                            {formatTime(
                                                                                periodClass
                                                                                    .period
                                                                                    .end_time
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
                                            );
                                        }
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Legend */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Legend</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-blue-50 border border-blue-200 rounded"></div>
                                <span className="text-sm">Today</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-white border border-gray-300 rounded"></div>
                                <span className="text-sm">Regular Day</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
