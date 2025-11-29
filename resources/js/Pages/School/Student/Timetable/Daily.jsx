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
import {
    Calendar,
    Clock,
    MapPin,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { useState } from "react";

export default function TimetableDaily({
    timetable,
    selectedDay,
    class: classData,
}) {
    const [currentDate, setCurrentDate] = useState(new Date());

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

    const getCurrentPeriod = () => {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        return safeTimetable.find((period) => {
            const [startHours, startMinutes] = period.period?.start_time?.split(
                ":"
            ) || ["0", "0"];
            const [endHours, endMinutes] = period.period?.end_time?.split(
                ":"
            ) || ["0", "0"];
            const startTime =
                parseInt(startHours) * 60 + parseInt(startMinutes);
            const endTime = parseInt(endHours) * 60 + parseInt(endMinutes);

            return currentTime >= startTime && currentTime <= endTime;
        });
    };

    // Safe data access
    const safeTimetable = timetable || [];
    const safeSelectedDay = selectedDay || "monday";
    const safeClassData = classData || { name: "No Class" };

    const currentPeriod = getCurrentPeriod();

    const navigateDay = (direction) => {
        const newDate = new Date(currentDate);
        if (direction === "prev") {
            newDate.setDate(newDate.getDate() - 1);
        } else {
            newDate.setDate(newDate.getDate() + 1);
        }
        setCurrentDate(newDate);

        // You might want to reload the page with the new day
        const newDay = newDate
            .toLocaleString("en-us", { weekday: "long" })
            .toLowerCase();
        window.location.href = route("student.timetable.daily", {
            day: newDay,
        });
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Daily Timetable
                </h2>
            }
        >
            <Head title="Daily Timetable" />

            <div className="space-y-6">
                {/* Header */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {dayNames[safeSelectedDay]} Schedule
                                </h1>
                                <p className="text-gray-600">
                                    Class: {safeClassData.name}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigateDay("prev")}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" />
                                    Previous
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={route("student.timetable.index")}
                                    >
                                        Weekly View
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigateDay("next")}
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Current Period Indicator */}
                {currentPeriod && (
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                                <div>
                                    <h3 className="font-semibold text-blue-900">
                                        Current Class
                                    </h3>
                                    <p className="text-blue-700">
                                        {currentPeriod.subject?.name ||
                                            "No Subject"}{" "}
                                        with{" "}
                                        {currentPeriod.teacher?.user
                                            ?.first_name || ""}{" "}
                                        {currentPeriod.teacher?.user
                                            ?.last_name || ""}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Daily Schedule */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            {dayNames[safeSelectedDay]}'s Classes
                        </CardTitle>
                        <CardDescription>
                            Your schedule for {dayNames[safeSelectedDay]}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {safeTimetable.length > 0 ? (
                            <div className="space-y-4">
                                {safeTimetable.map((period) => {
                                    const isCurrent =
                                        currentPeriod &&
                                        currentPeriod.id === period.id;
                                    return (
                                        <div
                                            key={period.id}
                                            className={`flex items-center justify-between p-4 border rounded-lg transition-all ${
                                                isCurrent
                                                    ? "bg-blue-50 border-blue-200 shadow-md"
                                                    : "bg-white border-gray-200 hover:shadow-md"
                                            }`}
                                        >
                                            <div className="flex items-center space-x-4">
                                                <div
                                                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                                                        isCurrent
                                                            ? "bg-blue-100 text-blue-600"
                                                            : "bg-gray-100 text-gray-600"
                                                    }`}
                                                >
                                                    <Clock className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-lg">
                                                        {period.subject?.name ||
                                                            "No Subject"}
                                                    </h3>
                                                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-1">
                                                        <span className="flex items-center gap-1">
                                                            <MapPin className="h-4 w-4" />
                                                            {period.room ||
                                                                "No room assigned"}
                                                        </span>
                                                        <span>
                                                            Teacher:{" "}
                                                            {period.teacher
                                                                ?.user
                                                                ?.first_name ||
                                                                ""}{" "}
                                                            {period.teacher
                                                                ?.user
                                                                ?.last_name ||
                                                                ""}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <div
                                                    className={`text-lg font-semibold ${
                                                        isCurrent
                                                            ? "text-blue-700"
                                                            : "text-gray-900"
                                                    }`}
                                                >
                                                    {formatTime(
                                                        period.period
                                                            ?.start_time
                                                    )}{" "}
                                                    -{" "}
                                                    {formatTime(
                                                        period.period?.end_time
                                                    )}
                                                </div>
                                                <div className="text-sm text-gray-600 mt-1">
                                                    Period{" "}
                                                    {period.period
                                                        ?.period_number ||
                                                        "N/A"}
                                                </div>
                                                {isCurrent && (
                                                    <Badge
                                                        variant="default"
                                                        className="mt-2 bg-blue-100 text-blue-800 border-blue-200"
                                                    >
                                                        In Progress
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Calendar className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    No classes scheduled
                                </h3>
                                <p className="text-gray-600">
                                    There are no classes scheduled for{" "}
                                    {dayNames[safeSelectedDay]}.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Day Navigation */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex justify-between">
                            <Button
                                variant="outline"
                                onClick={() => navigateDay("prev")}
                            >
                                <ChevronLeft className="h-4 w-4 mr-2" />
                                Previous Day
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={route("student.timetable.index")}>
                                    Back to Weekly View
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => navigateDay("next")}
                            >
                                Next Day
                                <ChevronRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
