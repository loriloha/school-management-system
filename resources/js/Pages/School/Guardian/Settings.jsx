import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Label } from "@/Components/UI/label";
import { Switch } from "@/Components/UI/switch";
import { Bell, MessageSquare, Shield, User } from "lucide-react";

export default function Settings() {
    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Parent Settings
                </h2>
            }
        >
            <Head title="Parent Settings" />

            <div className="space-y-6">
                {/* Notification Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="w-5 h-5" />
                            Notification Settings
                        </CardTitle>
                        <CardDescription>
                            Manage how you receive notifications about your
                            children's activities
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="attendance-notifications">
                                    Attendance Notifications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Receive notifications when your child is
                                    marked absent or late
                                </p>
                            </div>
                            <Switch
                                id="attendance-notifications"
                                defaultChecked
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="assignment-notifications">
                                    Assignment Notifications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Get notified about new assignments and
                                    upcoming deadlines
                                </p>
                            </div>
                            <Switch
                                id="assignment-notifications"
                                defaultChecked
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="grade-notifications">
                                    Grade Notifications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Receive notifications when new grades are
                                    published
                                </p>
                            </div>
                            <Switch id="grade-notifications" defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="fee-notifications">
                                    Fee Notifications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Get reminders about upcoming fee payments
                                </p>
                            </div>
                            <Switch id="fee-notifications" defaultChecked />
                        </div>
                    </CardContent>
                </Card>

                {/* Communication Preferences */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="w-5 h-5" />
                            Communication Preferences
                        </CardTitle>
                        <CardDescription>
                            Choose how you want to receive communications from
                            the school
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="email-communications">
                                    Email Communications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Receive important updates via email
                                </p>
                            </div>
                            <Switch id="email-communications" defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="sms-notifications">
                                    SMS Notifications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Get urgent notifications via SMS
                                </p>
                            </div>
                            <Switch id="sms-notifications" defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="app-notifications">
                                    App Notifications
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Receive push notifications in the app
                                </p>
                            </div>
                            <Switch id="app-notifications" defaultChecked />
                        </div>
                    </CardContent>
                </Card>

                {/* Privacy Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5" />
                            Privacy & Security
                        </CardTitle>
                        <CardDescription>
                            Manage your privacy and security preferences
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="profile-visibility">
                                    Profile Visibility
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Allow teachers to see your contact
                                    information
                                </p>
                            </div>
                            <Switch id="profile-visibility" defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label htmlFor="two-factor">
                                    Two-Factor Authentication
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Add an extra layer of security to your
                                    account
                                </p>
                            </div>
                            <Switch id="two-factor" />
                        </div>
                    </CardContent>
                </Card>

                {/* Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5" />
                            Account Actions
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Button
                            variant="outline"
                            className="w-full justify-start"
                            asChild
                        >
                            <a href={route("guardian.profile.edit")}>
                                Edit Profile Information
                            </a>
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full justify-start"
                        >
                            Download My Data
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full justify-start text-destructive"
                        >
                            Request Account Deletion
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </GuardianLayout>
    );
}
