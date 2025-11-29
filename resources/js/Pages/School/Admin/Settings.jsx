// resources/js/Pages/School/Admin/Settings.jsx

import { Head } from "@inertiajs/react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import { Textarea } from "@/Components/UI/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { Switch } from "@/Components/UI/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/UI/tabs";
import {
    Building,
    Users,
    BookOpen,
    Calendar,
    Shield,
    Bell,
    Save,
} from "lucide-react";

export default function Settings() {
    return (
        <SchoolAdminLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-[#1D437F]">
                            School Settings
                        </h2>
                        <p className="text-[#AAABAB]">
                            Manage your school's configuration and preferences
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="School Settings" />

            <Tabs defaultValue="general" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger
                        value="general"
                        className="flex items-center space-x-2"
                    >
                        <Building className="w-4 h-4" />
                        <span>General</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="academic"
                        className="flex items-center space-x-2"
                    >
                        <BookOpen className="w-4 h-4" />
                        <span>Academic</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="notifications"
                        className="flex items-center space-x-2"
                    >
                        <Bell className="w-4 h-4" />
                        <span>Notifications</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="security"
                        className="flex items-center space-x-2"
                    >
                        <Shield className="w-4 h-4" />
                        <span>Security</span>
                    </TabsTrigger>
                </TabsList>

                {/* General Settings */}
                <TabsContent value="general" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>School Information</CardTitle>
                            <CardDescription>
                                Basic information about your school
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="schoolName">
                                        School Name
                                    </Label>
                                    <Input
                                        id="schoolName"
                                        placeholder="Enter school name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="schoolCode">
                                        School Code
                                    </Label>
                                    <Input
                                        id="schoolCode"
                                        placeholder="Enter school code"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="schoolAddress">Address</Label>
                                <Textarea
                                    id="schoolAddress"
                                    placeholder="Enter school address"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="schoolPhone">
                                        Phone Number
                                    </Label>
                                    <Input
                                        id="schoolPhone"
                                        placeholder="Enter phone number"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="schoolEmail">Email</Label>
                                    <Input
                                        id="schoolEmail"
                                        type="email"
                                        placeholder="Enter email address"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="schoolType">
                                        School Type
                                    </Label>
                                    <Select>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select school type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="public">
                                                Public
                                            </SelectItem>
                                            <SelectItem value="private">
                                                Private
                                            </SelectItem>
                                            <SelectItem value="international">
                                                International
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="schoolLevel">
                                        School Level
                                    </Label>
                                    <Select>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select school level" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="primary">
                                                Primary
                                            </SelectItem>
                                            <SelectItem value="secondary">
                                                Secondary
                                            </SelectItem>
                                            <SelectItem value="both">
                                                Both
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>System Preferences</CardTitle>
                            <CardDescription>
                                Configure system-wide preferences
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="autoBackup">
                                        Automatic Backup
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Enable automatic daily backups
                                    </p>
                                </div>
                                <Switch id="autoBackup" />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="maintenanceMode">
                                        Maintenance Mode
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Temporarily disable access for
                                        maintenance
                                    </p>
                                </div>
                                <Switch id="maintenanceMode" />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="studentRegistration">
                                        Student Self-Registration
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Allow students to register themselves
                                    </p>
                                </div>
                                <Switch id="studentRegistration" />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Academic Settings */}
                <TabsContent value="academic" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Academic Configuration</CardTitle>
                            <CardDescription>
                                Configure academic year and term settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="currentAcademicYear">
                                        Current Academic Year
                                    </Label>
                                    <Select>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select academic year" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="2024-2025">
                                                2024-2025
                                            </SelectItem>
                                            <SelectItem value="2025-2026">
                                                2025-2026
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="gradingSystem">
                                        Grading System
                                    </Label>
                                    <Select>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select grading system" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">
                                                Percentage
                                            </SelectItem>
                                            <SelectItem value="letter">
                                                Letter Grades
                                            </SelectItem>
                                            <SelectItem value="gpa">
                                                GPA
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="attendanceThreshold">
                                        Attendance Threshold (%)
                                    </Label>
                                    <Input
                                        id="attendanceThreshold"
                                        type="number"
                                        min="0"
                                        max="100"
                                        placeholder="75"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="passingGrade">
                                        Passing Grade (%)
                                    </Label>
                                    <Input
                                        id="passingGrade"
                                        type="number"
                                        min="0"
                                        max="100"
                                        placeholder="50"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Classroom Settings</CardTitle>
                            <CardDescription>
                                Configure classroom and timetable settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="maxClassSize">
                                        Maximum Class Size
                                    </Label>
                                    <Input
                                        id="maxClassSize"
                                        type="number"
                                        min="1"
                                        placeholder="40"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="periodDuration">
                                        Period Duration (minutes)
                                    </Label>
                                    <Input
                                        id="periodDuration"
                                        type="number"
                                        min="15"
                                        placeholder="45"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="autoTimetable">
                                        Auto-generate Timetable
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Automatically generate timetable based
                                        on constraints
                                    </p>
                                </div>
                                <Switch id="autoTimetable" />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notification Settings */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notification Preferences</CardTitle>
                            <CardDescription>
                                Configure how and when to send notifications
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <h4 className="font-medium">
                                    Email Notifications
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="emailAttendance">
                                            Attendance Reports
                                        </Label>
                                        <Switch
                                            id="emailAttendance"
                                            defaultChecked
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="emailGrades">
                                            Grade Updates
                                        </Label>
                                        <Switch
                                            id="emailGrades"
                                            defaultChecked
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="emailAssignments">
                                            Assignment Deadlines
                                        </Label>
                                        <Switch id="emailAssignments" />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="emailAnnouncements">
                                            School Announcements
                                        </Label>
                                        <Switch
                                            id="emailAnnouncements"
                                            defaultChecked
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="font-medium">
                                    SMS Notifications
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="smsAttendance">
                                            Attendance Alerts
                                        </Label>
                                        <Switch id="smsAttendance" />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="smsEmergency">
                                            Emergency Notifications
                                        </Label>
                                        <Switch
                                            id="smsEmergency"
                                            defaultChecked
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="smsFeeReminders">
                                            Fee Reminders
                                        </Label>
                                        <Switch id="smsFeeReminders" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="font-medium">
                                    In-App Notifications
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="appMessages">
                                            New Messages
                                        </Label>
                                        <Switch
                                            id="appMessages"
                                            defaultChecked
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="appUpdates">
                                            System Updates
                                        </Label>
                                        <Switch
                                            id="appUpdates"
                                            defaultChecked
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="appEvents">
                                            Calendar Events
                                        </Label>
                                        <Switch id="appEvents" />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Settings */}
                <TabsContent value="security" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Security & Access Control</CardTitle>
                            <CardDescription>
                                Manage security settings and user access
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="sessionTimeout">
                                    Session Timeout (minutes)
                                </Label>
                                <Input
                                    id="sessionTimeout"
                                    type="number"
                                    min="5"
                                    max="480"
                                    placeholder="30"
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="twoFactorAuth">
                                        Two-Factor Authentication
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Require 2FA for all admin accounts
                                    </p>
                                </div>
                                <Switch id="twoFactorAuth" />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="passwordPolicy">
                                        Strong Password Policy
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Enforce strong password requirements
                                    </p>
                                </div>
                                <Switch id="passwordPolicy" defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="loginAlerts">
                                        Login Alerts
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Send email alerts for new logins
                                    </p>
                                </div>
                                <Switch id="loginAlerts" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Data & Privacy</CardTitle>
                            <CardDescription>
                                Configure data retention and privacy settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="dataRetention">
                                        Data Retention (years)
                                    </Label>
                                    <Input
                                        id="dataRetention"
                                        type="number"
                                        min="1"
                                        max="10"
                                        placeholder="5"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="backupRetention">
                                        Backup Retention (days)
                                    </Label>
                                    <Input
                                        id="backupRetention"
                                        type="number"
                                        min="1"
                                        max="365"
                                        placeholder="30"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="gdprCompliance">
                                        GDPR Compliance
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Enable GDPR compliance features
                                    </p>
                                </div>
                                <Switch id="gdprCompliance" />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <Label htmlFor="dataExport">
                                        Allow Data Export
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        Allow users to export their personal
                                        data
                                    </p>
                                </div>
                                <Switch id="dataExport" defaultChecked />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Save Button */}
            <div className="flex justify-end space-x-4 mt-6">
                <Button variant="outline">Reset to Defaults</Button>
                <Button className="bg-[#1D437F] hover:bg-[#469FC9]">
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                </Button>
            </div>
        </SchoolAdminLayout>
    );
}
