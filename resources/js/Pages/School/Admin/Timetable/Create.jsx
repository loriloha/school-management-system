// [file name]: resources/js/Pages/School/Admin/Timetable/Create.jsx
import { Head, usePage, router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { Alert, AlertDescription } from "@/Components/UI/alert";
import {
    AlertCircle,
    ArrowLeft,
    Save,
    RefreshCw,
    Settings,
    Calendar,
} from "lucide-react";

export default function Create({
    classes,
    subjects,
    teachers,
    days,
    periods,
    periodTypes,
}) {
    const { errors, flash } = usePage().props;
    const [formData, setFormData] = useState({
        class_id: "",
        subject_id: "",
        teacher_id: "",
        day: "monday",
        period_id: "",
        room: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [conflicts, setConflicts] = useState({});

    const classPeriods = Array.isArray(periods)
        ? periods.filter((period) => period.type === "class")
        : [];

    useEffect(() => {
        if (classPeriods.length > 0 && !formData.period_id) {
            setFormData((prev) => ({
                ...prev,
                period_id: classPeriods[0].id.toString(),
            }));
        }
    }, [classPeriods, formData.period_id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setConflicts({});
        try {
            await router.post(route("school-admin.timetable.store"), formData);
        } catch (error) {
            console.error("Form submission error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const checkAvailability = async () => {
        if (
            !formData.teacher_id ||
            !formData.class_id ||
            !formData.day ||
            !formData.period_id
        )
            return;
        try {
            const response = await router.post(
                route("school-admin.timetable.check-availability"),
                {
                    teacher_id: formData.teacher_id,
                    class_id: formData.class_id,
                    day: formData.day,
                    period_id: formData.period_id,
                }
            );
            setConflicts(response.props.conflicts || {});
        } catch (error) {
            console.error("Availability check failed:", error);
        }
    };

    useEffect(() => {
        const timer = setTimeout(checkAvailability, 500);
        return () => clearTimeout(timer);
    }, [
        formData.teacher_id,
        formData.class_id,
        formData.day,
        formData.period_id,
    ]);

    const selectedPeriod = classPeriods.find(
        (p) => p.id.toString() === formData.period_id
    );

    return (
        <SchoolAdminLayout>
            <Head title="Add Timetable Period" />
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-xs px-2 py-1 h-8"
                    >
                        <a href={route("school-admin.timetable.index")}>
                            <ArrowLeft className="w-3 h-3 mr-1" />
                            Back to Timetable
                        </a>
                    </Button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Add Timetable Period
                        </h1>
                        <p className="text-gray-600 text-xs">
                            Schedule a single class period
                        </p>
                    </div>
                </div>

                {classPeriods.length === 0 && (
                    <Card className="border-amber-200 bg-amber-50">
                        <CardContent className="p-3">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center">
                                    <Settings className="w-3 h-3 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-amber-800 text-sm">
                                        Setup Required
                                    </h3>
                                    <p className="text-amber-700 text-xs">
                                        Please set up your school periods first.
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    className="ml-auto text-xs px-2 py-1 h-8"
                                >
                                    <a
                                        href={route(
                                            "school-admin.periods.index"
                                        )}
                                    >
                                        <Settings className="w-3 h-3 mr-1" />
                                        Setup Periods
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-base">
                                    Period Details
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Fill in the details for the new timetable
                                    period
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-3">
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-3"
                                >
                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="class_id"
                                            className="text-xs"
                                        >
                                            Class *
                                        </Label>
                                        <Select
                                            value={formData.class_id}
                                            onValueChange={(value) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    class_id: value,
                                                }))
                                            }
                                            required
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="Select a class" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {classes.map((classItem) => (
                                                    <SelectItem
                                                        key={classItem.id}
                                                        value={classItem.id.toString()}
                                                        className="text-xs"
                                                    >
                                                        {classItem.name}{" "}
                                                        {classItem.section
                                                            ? `- ${classItem.section}`
                                                            : ""}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.class_id && (
                                            <p className="text-xs text-red-600">
                                                {errors.class_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="subject_id"
                                            className="text-xs"
                                        >
                                            Subject *
                                        </Label>
                                        <Select
                                            value={formData.subject_id}
                                            onValueChange={(value) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    subject_id: value,
                                                }))
                                            }
                                            required
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="Select a subject" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {subjects.map((subject) => (
                                                    <SelectItem
                                                        key={subject.id}
                                                        value={subject.id.toString()}
                                                        className="text-xs"
                                                    >
                                                        {subject.name}{" "}
                                                        {subject.code
                                                            ? `(${subject.code})`
                                                            : ""}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.subject_id && (
                                            <p className="text-xs text-red-600">
                                                {errors.subject_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="teacher_id"
                                            className="text-xs"
                                        >
                                            Teacher *
                                        </Label>
                                        <Select
                                            value={formData.teacher_id}
                                            onValueChange={(value) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    teacher_id: value,
                                                }))
                                            }
                                            required
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="Select a teacher" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {teachers.map((teacher) => (
                                                    <SelectItem
                                                        key={teacher.id}
                                                        value={teacher.id.toString()}
                                                        className="text-xs"
                                                    >
                                                        {
                                                            teacher.user
                                                                ?.first_name
                                                        }{" "}
                                                        {
                                                            teacher.user
                                                                ?.last_name
                                                        }
                                                        {teacher.employee_id
                                                            ? ` (${teacher.employee_id})`
                                                            : ""}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.teacher_id && (
                                            <p className="text-xs text-red-600">
                                                {errors.teacher_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="day"
                                            className="text-xs"
                                        >
                                            Day *
                                        </Label>
                                        <Select
                                            value={formData.day}
                                            onValueChange={(value) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    day: value,
                                                }))
                                            }
                                            required
                                        >
                                            <SelectTrigger className="h-8 text-xs">
                                                <SelectValue placeholder="Select a day" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {days.map((day) => (
                                                    <SelectItem
                                                        key={day}
                                                        value={day}
                                                        className="text-xs"
                                                    >
                                                        {day
                                                            .charAt(0)
                                                            .toUpperCase() +
                                                            day.slice(1)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="period_id"
                                            className="text-xs"
                                        >
                                            Time Period *
                                        </Label>
                                        {classPeriods.length > 0 ? (
                                            <Select
                                                value={formData.period_id}
                                                onValueChange={(value) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        period_id: value,
                                                    }))
                                                }
                                                required
                                            >
                                                <SelectTrigger className="h-8 text-xs">
                                                    <SelectValue placeholder="Select a time period" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {classPeriods.map(
                                                        (period) => (
                                                            <SelectItem
                                                                key={period.id}
                                                                value={period.id.toString()}
                                                                className="text-xs"
                                                            >
                                                                Period{" "}
                                                                {
                                                                    period.period_number
                                                                }
                                                                :{" "}
                                                                {
                                                                    period.start_time
                                                                }{" "}
                                                                -{" "}
                                                                {
                                                                    period.end_time
                                                                }
                                                            </SelectItem>
                                                        )
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <div className="p-2 border border-amber-200 rounded-md bg-amber-50 text-amber-700 text-xs">
                                                No periods set up. Please{" "}
                                                <a
                                                    href={route(
                                                        "school-admin.periods.index"
                                                    )}
                                                    className="underline font-medium"
                                                >
                                                    set up periods
                                                </a>{" "}
                                                first.
                                            </div>
                                        )}
                                        {errors.period_id && (
                                            <p className="text-xs text-red-600">
                                                {errors.period_id}
                                            </p>
                                        )}
                                    </div>

                                    {selectedPeriod && (
                                        <div className="p-2 bg-blue-50 border border-blue-200 rounded-md">
                                            <div className="flex items-center justify-between text-xs text-blue-800">
                                                <span>
                                                    <strong>Selected:</strong>{" "}
                                                    Period{" "}
                                                    {
                                                        selectedPeriod.period_number
                                                    }
                                                </span>
                                                <span>
                                                    {selectedPeriod.start_time}{" "}
                                                    - {selectedPeriod.end_time}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="room"
                                            className="text-xs"
                                        >
                                            Room
                                        </Label>
                                        <Input
                                            type="text"
                                            id="room"
                                            value={formData.room}
                                            onChange={(e) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    room: e.target.value,
                                                }))
                                            }
                                            placeholder="e.g., Room 101"
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    {conflicts.teacher && (
                                        <Alert
                                            variant="destructive"
                                            className="py-2"
                                        >
                                            <AlertCircle className="w-3 h-3" />
                                            <AlertDescription className="text-xs">
                                                {conflicts.teacher}
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                    {conflicts.class && (
                                        <Alert
                                            variant="destructive"
                                            className="py-2"
                                        >
                                            <AlertCircle className="w-3 h-3" />
                                            <AlertDescription className="text-xs">
                                                {conflicts.class}
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    <div className="flex gap-2 pt-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            asChild
                                            className="text-xs px-2 py-1 h-8"
                                        >
                                            <a
                                                href={route(
                                                    "school-admin.timetable.index"
                                                )}
                                            >
                                                Cancel
                                            </a>
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={
                                                isSubmitting ||
                                                Object.keys(conflicts).length >
                                                    0 ||
                                                classPeriods.length === 0
                                            }
                                            className="min-w-24 text-xs px-2 py-1 h-8"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                                                    Creating...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-3 h-3 mr-1" />
                                                    Create Period
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-4">
                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-base">
                                    Tips
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs text-gray-600">
                                <p>
                                    • Set up periods in the "Setup Periods"
                                    section
                                </p>
                                <p>• Subject and teacher are required</p>
                                <p>• System checks for scheduling conflicts</p>
                                <p>• Use drag-and-drop for bulk scheduling</p>
                            </CardContent>
                        </Card>

                        {(formData.teacher_id || formData.class_id) && (
                            <Card>
                                <CardHeader className="py-3">
                                    <CardTitle className="text-base">
                                        Availability Check
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 text-xs">
                                    {formData.teacher_id &&
                                        !conflicts.teacher && (
                                            <div className="flex items-center gap-1 text-green-600">
                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                Teacher is available
                                            </div>
                                        )}
                                    {formData.class_id && !conflicts.class && (
                                        <div className="flex items-center gap-1 text-green-600">
                                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                            Class slot is available
                                        </div>
                                    )}
                                    {(conflicts.teacher || conflicts.class) && (
                                        <div className="text-amber-600">
                                            Resolve conflicts before saving
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        <Card>
                            <CardHeader className="py-3">
                                <CardTitle className="text-base">
                                    Quick Actions
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button
                                    variant="outline"
                                    className="w-full justify-start text-xs px-2 py-1 h-8"
                                    asChild
                                >
                                    <a
                                        href={route(
                                            "school-admin.periods.index"
                                        )}
                                    >
                                        <Settings className="w-3 h-3 mr-1" />
                                        Setup Periods
                                    </a>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start text-xs px-2 py-1 h-8"
                                    asChild
                                >
                                    <a
                                        href={
                                            route(
                                                "school-admin.timetable.index"
                                            ) + "?view=drag-drop"
                                        }
                                    >
                                        <Calendar className="w-3 h-3 mr-1" />
                                        Bulk Schedule
                                    </a>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </SchoolAdminLayout>
    );
}
