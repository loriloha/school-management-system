import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    Calendar,
    Clock,
    MapPin,
    BookOpen,
    Users,
    ArrowLeft,
    CheckCircle,
    PlayCircle,
} from "lucide-react";

export default function TimetableDaily({ dailyTimetable, today }) {
    const formatTime = (timeString) => {
        if (!timeString) return "";
        const [hours, minutes] = timeString.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const getCurrentClass = () => {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes(); // Convert to minutes

        return dailyTimetable.find((slot) => {
            const [startHours, startMinutes] = slot.start_time
                .split(":")
                .map(Number);
            const [endHours, endMinutes] = slot.end_time.split(":").map(Number);
            const startTime = startHours * 60 + startMinutes;
            const endTime = endHours * 60 + endMinutes;

            return currentTime >= startTime && currentTime <= endTime;
        });
    };

    const getNextClass = () => {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        return dailyTimetable.find((slot) => {
            const [startHours, startMinutes] = slot.start_time
                .split(":")
                .map(Number);
            const startTime = startHours * 60 + startMinutes;
            return startTime > currentTime;
        });
    };

    const currentClass = getCurrentClass();
    const nextClass = getNextClass();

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
                                Daily Schedule
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {today}
                            </p>
                        </div>
                    </div>
                    <Badge variant="outline">
                        {dailyTimetable.length} Classes Today
                    </Badge>
                </div>
            }
        >
            <Head title="Daily Timetable" />

            {/* Current and Next Class Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Current Class */}
                {currentClass && (
                    <Card className="bg-blue-50 border-blue-200">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-blue-900">
                                <PlayCircle className="w-5 h-5" />
                                Currently Teaching
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-blue-900 text-lg">
                                            {currentClass.class_name}
                                        </h3>
                                        <p className="text-blue-700">
                                            {currentClass.subject_name}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="bg-blue-100 text-blue-800 border-blue-200"
                                    >
                                        In Progress
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center space-x-2 text-blue-700">
                                        <Clock className="h-4 w-4" />
                                        <span>
                                            {formatTime(
                                                currentClass.start_time
                                            )}{" "}
                                            -{" "}
                                            {formatTime(currentClass.end_time)}
                                        </span>
                                    </div>
                                    {currentClass.room && (
                                        <div className="flex items-center space-x-2 text-blue-700">
                                            <MapPin className="h-4 w-4" />
                                            <span>{currentClass.room}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2">
                                    <Button
                                        size="sm"
                                        className="bg-blue-600 hover:bg-blue-700"
                                        asChild
                                    >
                                        <Link
                                            href={route(
                                                "teacher.attendance.today",
                                                { class: currentClass.class_id }
                                            )}
                                        >
                                            Take Attendance
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Next Class */}
                {nextClass && (
                    <Card className="bg-green-50 border-green-200">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-green-900">
                                <Clock className="w-5 h-5" />
                                Next Class
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-green-900 text-lg">
                                            {nextClass.class_name}
                                        </h3>
                                        <p className="text-green-700">
                                            {nextClass.subject_name}
                                        </p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="bg-green-100 text-green-800 border-green-200"
                                    >
                                        Upcoming
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center space-x-2 text-green-700">
                                        <Clock className="h-4 w-4" />
                                        <span>
                                            {formatTime(nextClass.start_time)} -{" "}
                                            {formatTime(nextClass.end_time)}
                                        </span>
                                    </div>
                                    {nextClass.room && (
                                        <div className="flex items-center space-x-2 text-green-700">
                                            <MapPin className="h-4 w-4" />
                                            <span>{nextClass.room}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="border-green-300 text-green-700 hover:bg-green-100"
                                    >
                                        Set Reminder
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Daily Schedule */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Today's Schedule
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {dailyTimetable.length > 0 ? (
                        <div className="space-y-4">
                            {dailyTimetable.map((slot, index) => {
                                const isCurrent = currentClass?.id === slot.id;
                                const isCompleted = slot.status === "completed";
                                const isUpcoming =
                                    slot.status === "upcoming" && !isCurrent;

                                return (
                                    <div
                                        key={slot.id}
                                        className={`p-4 border rounded-lg transition-all ${
                                            isCurrent
                                                ? "border-blue-300 bg-blue-50 shadow-sm"
                                                : isCompleted
                                                ? "border-gray-200 bg-gray-50"
                                                : "border-border hover:shadow-md"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start space-x-4 flex-1">
                                                <div
                                                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                                        isCurrent
                                                            ? "bg-blue-100 text-blue-600"
                                                            : isCompleted
                                                            ? "bg-gray-100 text-gray-600"
                                                            : "bg-green-100 text-green-600"
                                                    }`}
                                                >
                                                    {isCompleted ? (
                                                        <CheckCircle className="h-6 w-6" />
                                                    ) : (
                                                        <BookOpen className="h-6 w-6" />
                                                    )}
                                                </div>

                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-3 mb-2">
                                                        <h3
                                                            className={`font-semibold ${
                                                                isCurrent
                                                                    ? "text-blue-900"
                                                                    : isCompleted
                                                                    ? "text-gray-700"
                                                                    : "text-foreground"
                                                            }`}
                                                        >
                                                            {slot.class_name}
                                                        </h3>
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                isCurrent
                                                                    ? "bg-blue-100 text-blue-800 border-blue-200"
                                                                    : isCompleted
                                                                    ? "bg-gray-100 text-gray-800 border-gray-200"
                                                                    : "bg-green-100 text-green-800 border-green-200"
                                                            }
                                                        >
                                                            {slot.status
                                                                .charAt(0)
                                                                .toUpperCase() +
                                                                slot.status.slice(
                                                                    1
                                                                )}
                                                        </Badge>
                                                    </div>

                                                    <p
                                                        className={`mb-2 ${
                                                            isCurrent
                                                                ? "text-blue-700"
                                                                : isCompleted
                                                                ? "text-gray-600"
                                                                : "text-muted-foreground"
                                                        }`}
                                                    >
                                                        {slot.subject_name}
                                                    </p>

                                                    <div className="flex items-center space-x-4 text-sm">
                                                        <div
                                                            className={`flex items-center space-x-1 ${
                                                                isCurrent
                                                                    ? "text-blue-600"
                                                                    : isCompleted
                                                                    ? "text-gray-500"
                                                                    : "text-muted-foreground"
                                                            }`}
                                                        >
                                                            <Clock className="h-4 w-4" />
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

                                                        {slot.room && (
                                                            <div
                                                                className={`flex items-center space-x-1 ${
                                                                    isCurrent
                                                                        ? "text-blue-600"
                                                                        : isCompleted
                                                                        ? "text-gray-500"
                                                                        : "text-muted-foreground"
                                                                }`}
                                                            >
                                                                <MapPin className="h-4 w-4" />
                                                                <span>
                                                                    {slot.room}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex space-x-2">
                                                {!isCompleted && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={route(
                                                                "teacher.attendance.today",
                                                                {
                                                                    class: slot.class_id,
                                                                }
                                                            )}
                                                        >
                                                            Take Attendance
                                                        </Link>
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route(
                                                            "teacher.classes.show",
                                                            {
                                                                class: slot.class_id,
                                                            }
                                                        )}
                                                    >
                                                        View Class
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No Classes Today
                            </h3>
                            <p className="text-muted-foreground">
                                Enjoy your free day! There are no classes
                                scheduled for today.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Quick Stats */}
            {dailyTimetable.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {
                                    dailyTimetable.filter(
                                        (s) => s.status === "completed"
                                    ).length
                                }
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Completed
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {
                                    dailyTimetable.filter(
                                        (s) => s.status === "ongoing"
                                    ).length
                                }
                            </p>
                            <p className="text-sm text-muted-foreground">
                                In Progress
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {
                                    dailyTimetable.filter(
                                        (s) => s.status === "upcoming"
                                    ).length
                                }
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Upcoming
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                                {dailyTimetable.length}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </TeacherLayout>
    );
}
