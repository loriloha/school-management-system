import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, useForm } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Switch } from "@/Components/UI/switch";
import { Label } from "@/Components/UI/label";
import { Input } from "@/Components/UI/input";
import { Textarea } from "@/Components/UI/textarea";
import {
    Bell,
    Mail,
    Shield,
    Palette,
    Languages,
    Save,
    User,
    Calendar,
    BookOpen,
    Eye,
} from "lucide-react";
import { useState } from "react";

export default function Settings() {
    const { data, setData, post, processing, errors } = useForm({
        // Notification settings
        email_notifications: true,
        assignment_alerts: true,
        attendance_reminders: true,
        class_updates: true,

        // Communication preferences
        parent_communication: true,
        student_messages: false,
        announcements: true,

        // Display settings
        dark_mode: false,
        compact_view: false,
        language: "en",

        // Privacy settings
        show_profile: true,
        show_email: false,
        show_phone: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("teacher.settings.update"));
    };

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Teacher Settings
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage your account preferences and notifications
                        </p>
                    </div>
                    <Button onClick={submit} disabled={processing}>
                        <Save className="h-4 w-4 mr-2" />
                        {processing ? "Saving..." : "Save Preferences"}
                    </Button>
                </div>
            }
        >
            <Head title="Teacher Settings" />

            <form onSubmit={submit}>
                <div className="space-y-6">
                    {/* Notification Settings */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5" />
                                Notification Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="email_notifications">
                                        Email Notifications
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Receive email alerts for important
                                        updates
                                    </p>
                                </div>
                                <Switch
                                    id="email_notifications"
                                    checked={data.email_notifications}
                                    onCheckedChange={(checked) =>
                                        setData("email_notifications", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="assignment_alerts">
                                        Assignment Alerts
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when students submit
                                        assignments
                                    </p>
                                </div>
                                <Switch
                                    id="assignment_alerts"
                                    checked={data.assignment_alerts}
                                    onCheckedChange={(checked) =>
                                        setData("assignment_alerts", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="attendance_reminders">
                                        Attendance Reminders
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Daily reminders to mark attendance
                                    </p>
                                </div>
                                <Switch
                                    id="attendance_reminders"
                                    checked={data.attendance_reminders}
                                    onCheckedChange={(checked) =>
                                        setData("attendance_reminders", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="class_updates">
                                        Class Schedule Updates
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Notifications for timetable changes
                                    </p>
                                </div>
                                <Switch
                                    id="class_updates"
                                    checked={data.class_updates}
                                    onCheckedChange={(checked) =>
                                        setData("class_updates", checked)
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Communication Preferences */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Mail className="h-5 w-5" />
                                Communication Preferences
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="parent_communication">
                                        Parent Communication
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Allow parents to contact you through the
                                        platform
                                    </p>
                                </div>
                                <Switch
                                    id="parent_communication"
                                    checked={data.parent_communication}
                                    onCheckedChange={(checked) =>
                                        setData("parent_communication", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="student_messages">
                                        Student Messages
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Allow students to send you messages
                                    </p>
                                </div>
                                <Switch
                                    id="student_messages"
                                    checked={data.student_messages}
                                    onCheckedChange={(checked) =>
                                        setData("student_messages", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="announcements">
                                        School Announcements
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Receive school-wide announcements
                                    </p>
                                </div>
                                <Switch
                                    id="announcements"
                                    checked={data.announcements}
                                    onCheckedChange={(checked) =>
                                        setData("announcements", checked)
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Display Settings */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Palette className="h-5 w-5" />
                                Display Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="dark_mode">Dark Mode</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Use dark theme across the application
                                    </p>
                                </div>
                                <Switch
                                    id="dark_mode"
                                    checked={data.dark_mode}
                                    onCheckedChange={(checked) =>
                                        setData("dark_mode", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="compact_view">
                                        Compact View
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Use compact layout for lists and tables
                                    </p>
                                </div>
                                <Switch
                                    id="compact_view"
                                    checked={data.compact_view}
                                    onCheckedChange={(checked) =>
                                        setData("compact_view", checked)
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="language">Language</Label>
                                <select
                                    id="language"
                                    value={data.language}
                                    onChange={(e) =>
                                        setData("language", e.target.value)
                                    }
                                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                                >
                                    <option value="en">English</option>
                                    <option value="es">Spanish</option>
                                    <option value="fr">French</option>
                                    <option value="de">German</option>
                                </select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Privacy Settings */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Privacy Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="show_profile">
                                        Show Profile to Students
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Allow students to view your teacher
                                        profile
                                    </p>
                                </div>
                                <Switch
                                    id="show_profile"
                                    checked={data.show_profile}
                                    onCheckedChange={(checked) =>
                                        setData("show_profile", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="show_email">
                                        Show Email Address
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Make your email address visible to
                                        students and parents
                                    </p>
                                </div>
                                <Switch
                                    id="show_email"
                                    checked={data.show_email}
                                    onCheckedChange={(checked) =>
                                        setData("show_email", checked)
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="show_phone">
                                        Show Phone Number
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Make your phone number visible to
                                        students and parents
                                    </p>
                                </div>
                                <Switch
                                    id="show_phone"
                                    checked={data.show_phone}
                                    onCheckedChange={(checked) =>
                                        setData("show_phone", checked)
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Teaching Preferences */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5" />
                                Teaching Preferences
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="office_hours">
                                        Office Hours
                                    </Label>
                                    <Input
                                        id="office_hours"
                                        placeholder="e.g., Mon-Fri 2:00 PM - 4:00 PM"
                                        value={data.office_hours || ""}
                                        onChange={(e) =>
                                            setData(
                                                "office_hours",
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="preferred_contact">
                                        Preferred Contact Method
                                    </Label>
                                    <select
                                        id="preferred_contact"
                                        value={
                                            data.preferred_contact || "email"
                                        }
                                        onChange={(e) =>
                                            setData(
                                                "preferred_contact",
                                                e.target.value
                                            )
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                                    >
                                        <option value="email">Email</option>
                                        <option value="message">
                                            Platform Message
                                        </option>
                                        <option value="phone">
                                            Phone Call
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="teaching_philosophy">
                                    Teaching Philosophy (Optional)
                                </Label>
                                <Textarea
                                    id="teaching_philosophy"
                                    placeholder="Share your teaching approach and philosophy..."
                                    rows={4}
                                    value={data.teaching_philosophy || ""}
                                    onChange={(e) =>
                                        setData(
                                            "teaching_philosophy",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="specializations">
                                    Specializations & Expertise
                                </Label>
                                <Input
                                    id="specializations"
                                    placeholder="e.g., Mathematics, Science, Literature..."
                                    value={data.specializations || ""}
                                    onChange={(e) =>
                                        setData(
                                            "specializations",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* System Information */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                System Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Account Type
                                        </span>
                                        <span className="font-medium">
                                            Teacher
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Member Since
                                        </span>
                                        <span className="font-medium">
                                            January 2024
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Last Login
                                        </span>
                                        <span className="font-medium">
                                            Today, 09:24 AM
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Active Classes
                                        </span>
                                        <span className="font-medium">
                                            4 Classes
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Total Students
                                        </span>
                                        <span className="font-medium">
                                            120 Students
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Storage Used
                                        </span>
                                        <span className="font-medium">
                                            245 MB / 5 GB
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-4">
                        <Button type="button" variant="outline">
                            Reset to Defaults
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <Save className="h-4 w-4 mr-2" />
                            {processing ? "Saving..." : "Save All Settings"}
                        </Button>
                    </div>
                </div>
            </form>
        </TeacherLayout>
    );
}
