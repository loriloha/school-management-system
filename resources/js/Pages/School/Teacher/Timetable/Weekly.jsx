import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    Calendar,
    Clock,
    MapPin,
    BookOpen,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

export default function TimetableWeekly({ weeklyTimetable, weekRange }) {
    const days = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
    ];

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
        const currentTime = now.getHours() * 60 + now.getMinutes(); // Convert to minutes

        for (const day of days) {
            const slots = weeklyTimetable[day]?.slots || [];
            for (const slot of slots) {
                const [startHours, startMinutes] = slot.start_time
                    .split(":")
                    .map(Number);
                const [endHours, endMinutes] = slot.end_time
                    .split(":")
                    .map(Number);
                const startTime = startHours * 60 + startMinutes;
                const endTime = endHours * 60 + endMinutes;

                if (currentTime >= startTime && currentTime <= endTime) {
                    return { day, slot };
                }
            }
        }
        return null;
    };

    const currentPeriod = getCurrentPeriod();

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("teacher.timetable.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Timetable
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Weekly Timetable
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {weekRange}
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Previous
                        </Button>
                        <Button variant="outline" size="sm">
                            Next
                            <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title="Weekly Timetable" />

            {/* Current Class Alert */}
            {currentPeriod && (
                <Card className="bg-blue-50 border-blue-200 mb-6">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <BookOpen className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="font-medium text-blue-900">
                                        Currently Teaching
                                    </p>
                                    <p className="text-sm text-blue-700">
                                        {currentPeriod.slot.class_name} -{" "}
                                        {currentPeriod.slot.subject_name}
                                    </p>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className="bg-blue-100 text-blue-800 border-blue-200"
                            >
                                Until {formatTime(currentPeriod.slot.end_time)}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Weekly Schedule Grid */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Weekly Schedule
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <div className="min-w-full grid grid-cols-1 md:grid-cols-6 gap-4">
                            {days.map((day) => {
                                const dayData = weeklyTimetable[day];
                                const slots = dayData?.slots || [];

                                return (
                                    <div
                                        key={day}
                                        className="border border-border rounded-lg"
                                    >
                                        {/* Day Header */}
                                        <div className="p-4 border-b border-border bg-muted">
                                            <h3 className="font-semibold text-foreground capitalize">
                                                {day}
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {dayData?.date}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {slots.length}{" "}
                                                {slots.length === 1
                                                    ? "class"
                                                    : "classes"}
                                            </p>
                                        </div>

                                        {/* Class Slots */}
                                        <div className="p-4 space-y-3">
                                            {slots.length > 0 ? (
                                                slots.map((slot, index) => {
                                                    const isCurrent =
                                                        currentPeriod?.day ===
                                                            day &&
                                                        currentPeriod?.slot
                                                            .class_name ===
                                                            slot.class_name;

                                                    return (
                                                        <div
                                                            key={index}
                                                            className={`p-3 border rounded-lg transition-all ${
                                                                isCurrent
                                                                    ? "border-blue-300 bg-blue-50 shadow-sm"
                                                                    : "border-border hover:shadow-md"
                                                            }`}
                                                        >
                                                            <div className="space-y-2">
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex-1">
                                                                        <h4
                                                                            className={`font-medium text-sm ${
                                                                                isCurrent
                                                                                    ? "text-blue-900"
                                                                                    : "text-foreground"
                                                                            }`}
                                                                        >
                                                                            {
                                                                                slot.class_name
                                                                            }
                                                                        </h4>
                                                                        <p
                                                                            className={`text-xs ${
                                                                                isCurrent
                                                                                    ? "text-blue-700"
                                                                                    : "text-muted-foreground"
                                                                            }`}
                                                                        >
                                                                            {
                                                                                slot.subject_name
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                    {slot.room && (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className={`text-xs ${
                                                                                isCurrent
                                                                                    ? "bg-blue-100 text-blue-800 border-blue-200"
                                                                                    : ""
                                                                            }`}
                                                                        >
                                                                            {
                                                                                slot.room
                                                                            }
                                                                        </Badge>
                                                                    )}
                                                                </div>

                                                                <div className="flex items-center space-x-4 text-xs">
                                                                    <div
                                                                        className={`flex items-center space-x-1 ${
                                                                            isCurrent
                                                                                ? "text-blue-700"
                                                                                : "text-muted-foreground"
                                                                        }`}
                                                                    >
                                                                        <Clock className="h-3 w-3" />
                                                                        <span>
                                                                            {formatTime(
                                                                                slot.start_time
                                                                            )}{" "}
                                                                            -{" "}
                                                                            {formatTime(
                                                                                slot.end_time
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                </div>

                                                                {isCurrent && (
                                                                    <Badge
                                                                        variant="default"
                                                                        className="bg-blue-600 text-white text-xs"
                                                                    >
                                                                        In
                                                                        Progress
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="text-center py-6 text-muted-foreground">
                                                    <BookOpen className="h-6 w-6 mx-auto mb-2 opacity-50" />
                                                    <p className="text-xs">
                                                        No classes
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Legend */}
            <Card className="bg-card border-border mt-6">
                <CardHeader>
                    <CardTitle className="text-sm">Legend</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
                            <span className="text-muted-foreground">
                                Current Class
                            </span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-white border border-border rounded"></div>
                            <span className="text-muted-foreground">
                                Scheduled Class
                            </span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                                Class Time
                            </span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                                Room Number
                            </span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </TeacherLayout>
    );
}
