import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Calendar, Clock, MapPin, BookOpen, Users } from "lucide-react";

export default function TimetableIndex({ timetable }) {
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

    const getCurrentDay = () => {
        return new Date()
            .toLocaleDateString("en-US", { weekday: "long" })
            .toLowerCase();
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Class Timetable
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            View your weekly class schedule
                        </p>
                    </div>
                    <Badge variant="outline">
                        {Object.values(timetable).flat().length} Classes
                    </Badge>
                </div>
            }
        >
            <Head title="Class Timetable" />

            <div className="space-y-6">
                {/* Weekly Timetable */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            Weekly Schedule
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {days.map((day) => {
                                const daySlots = timetable[day] || [];
                                const isToday = getCurrentDay() === day;

                                return (
                                    <div
                                        key={day}
                                        className="border border-border rounded-lg"
                                    >
                                        {/* Day Header */}
                                        <div
                                            className={`p-4 border-b border-border ${
                                                isToday
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-muted"
                                            }`}
                                        >
                                            <h3
                                                className={`font-semibold ${
                                                    isToday
                                                        ? "text-primary-foreground"
                                                        : "text-foreground"
                                                }`}
                                            >
                                                {dayNames[day]}
                                                {isToday && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="ml-2"
                                                    >
                                                        Today
                                                    </Badge>
                                                )}
                                            </h3>
                                            <p
                                                className={`text-sm ${
                                                    isToday
                                                        ? "text-primary-foreground/80"
                                                        : "text-muted-foreground"
                                                }`}
                                            >
                                                {daySlots.length}{" "}
                                                {daySlots.length === 1
                                                    ? "class"
                                                    : "classes"}
                                            </p>
                                        </div>

                                        {/* Class Slots */}
                                        <div className="p-4 space-y-3">
                                            {daySlots.length > 0 ? (
                                                daySlots.map((slot, index) => (
                                                    <div
                                                        key={index}
                                                        className="p-3 border border-border rounded-lg hover:shadow-md transition-shadow"
                                                    >
                                                        <div className="flex items-start justify-between mb-2">
                                                            <div className="flex-1">
                                                                <h4 className="font-medium text-foreground text-sm">
                                                                    {
                                                                        slot.class_name
                                                                    }
                                                                </h4>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {
                                                                        slot.subject_name
                                                                    }
                                                                </p>
                                                            </div>
                                                            {slot.room && (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="text-xs"
                                                                >
                                                                    {slot.room}
                                                                </Badge>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                                            <div className="flex items-center space-x-1">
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
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-center py-6 text-muted-foreground">
                                                    <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                    <p className="text-sm">
                                                        No classes scheduled
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-card border-border">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Classes
                                    </p>
                                    <p className="text-2xl font-bold text-foreground">
                                        {Object.values(timetable).flat().length}
                                    </p>
                                </div>
                                <BookOpen className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Teaching Days
                                    </p>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            days.filter(
                                                (day) =>
                                                    timetable[day]?.length > 0
                                            ).length
                                        }
                                    </p>
                                </div>
                                <Calendar className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Subjects
                                    </p>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            new Set(
                                                Object.values(timetable)
                                                    .flat()
                                                    .map(
                                                        (slot) =>
                                                            slot.subject_name
                                                    )
                                            ).size
                                        }
                                    </p>
                                </div>
                                <Users className="h-8 w-8 text-purple-500" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Classrooms
                                    </p>
                                    <p className="text-2xl font-bold text-foreground">
                                        {
                                            new Set(
                                                Object.values(timetable)
                                                    .flat()
                                                    .map((slot) => slot.room)
                                                    .filter(Boolean)
                                            ).size
                                        }
                                    </p>
                                </div>
                                <MapPin className="h-8 w-8 text-orange-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TeacherLayout>
    );
}
