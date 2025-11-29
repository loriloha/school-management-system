import StudentLayout from "@/Layouts/StudentLayout";
import { Head } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Bell, Shield, User, Palette } from "lucide-react";

export default function Settings() {
    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Settings
                </h2>
            }
        >
            <Head title="Settings" />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Notification Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="h-5 w-5" />
                            Notification Settings
                        </CardTitle>
                        <CardDescription>
                            Manage how you receive notifications and alerts
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">
                                    Assignment Reminders
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Get notified about upcoming assignment
                                    deadlines
                                </p>
                            </div>
                            <Button variant="outline">Configure</Button>
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">Grade Updates</h4>
                                <p className="text-sm text-muted-foreground">
                                    Receive notifications when new grades are
                                    posted
                                </p>
                            </div>
                            <Button variant="outline">Configure</Button>
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">
                                    Attendance Alerts
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Get alerts about your attendance status
                                </p>
                            </div>
                            <Button variant="outline">Configure</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Privacy Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            Privacy Settings
                        </CardTitle>
                        <CardDescription>
                            Control your privacy and data sharing preferences
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">
                                    Profile Visibility
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Control who can see your profile information
                                </p>
                            </div>
                            <Button variant="outline">Manage</Button>
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">Data Sharing</h4>
                                <p className="text-sm text-muted-foreground">
                                    Manage how your data is shared with teachers
                                </p>
                            </div>
                            <Button variant="outline">Configure</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Appearance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Palette className="h-5 w-5" />
                            Appearance
                        </CardTitle>
                        <CardDescription>
                            Customize the look and feel of your student portal
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">Theme</h4>
                                <p className="text-sm text-muted-foreground">
                                    Choose between light and dark mode
                                </p>
                            </div>
                            <Button variant="outline">Change Theme</Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Account Management */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Account Management
                        </CardTitle>
                        <CardDescription>
                            Manage your account settings and preferences
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">Change Password</h4>
                                <p className="text-sm text-muted-foreground">
                                    Update your account password
                                </p>
                            </div>
                            <Button variant="outline">Change Password</Button>
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <h4 className="font-medium">
                                    Two-Factor Authentication
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                    Add an extra layer of security to your
                                    account
                                </p>
                            </div>
                            <Button variant="outline">Enable 2FA</Button>
                        </div>

                        <div className="flex items-center justify-between p-4 border rounded-lg bg-red-50 border-red-200">
                            <div>
                                <h4 className="font-medium text-red-900">
                                    Delete Account
                                </h4>
                                <p className="text-sm text-red-700">
                                    Permanently delete your account and all data
                                </p>
                            </div>
                            <Button variant="destructive">
                                Delete Account
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
