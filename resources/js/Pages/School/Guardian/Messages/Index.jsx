import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Input } from "@/Components/UI/input";
import { MessageSquare, Users, Search, Plus, Mail, Bell } from "lucide-react";

export default function MessagesIndex({ messages, unreadCount }) {
    const getMessageTypeColor = (type) => {
        switch (type) {
            case "announcement":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "attendance":
                return "bg-orange-100 text-orange-800 border-orange-200";
            case "academic":
                return "bg-green-100 text-green-800 border-green-200";
            case "fee":
                return "bg-purple-100 text-purple-800 border-purple-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Messages
                </h2>
            }
        >
            <Head title="Messages" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    School Communications
                                </h1>
                                <p className="text-white/80 mt-2">
                                    Stay updated with important messages from
                                    the school
                                </p>
                            </div>
                            <MessageSquare className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Stats and Actions */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Unread Messages
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {unreadCount}
                                    </p>
                                </div>
                                <Bell className="h-8 w-8 text-orange-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Messages
                                    </p>
                                    <p className="text-2xl font-bold">
                                        {messages.length}
                                    </p>
                                </div>
                                <Mail className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        This Month
                                    </p>
                                    <p className="text-2xl font-bold">12</p>
                                </div>
                                <MessageSquare className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 text-center">
                            <Button className="w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                New Message
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Search and Filters */}
                <Card>
                    <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                <Input
                                    placeholder="Search messages..."
                                    className="pl-10"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline">All</Button>
                                <Button variant="outline">Unread</Button>
                                <Button variant="outline">Announcements</Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Messages List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Messages</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {messages.length > 0 ? (
                            <div className="space-y-4">
                                {messages.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`flex items-start space-x-4 p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer ${
                                            !message.is_read
                                                ? "bg-blue-50 border-blue-200"
                                                : ""
                                        }`}
                                    >
                                        <div
                                            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                                message.type === "announcement"
                                                    ? "bg-blue-100 text-blue-600"
                                                    : message.type ===
                                                      "attendance"
                                                    ? "bg-orange-100 text-orange-600"
                                                    : message.type ===
                                                      "academic"
                                                    ? "bg-green-100 text-green-600"
                                                    : "bg-purple-100 text-purple-600"
                                            }`}
                                        >
                                            <MessageSquare className="h-6 w-6" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        {message.subject}
                                                    </h3>
                                                    <p className="text-sm text-muted-foreground">
                                                        From:{" "}
                                                        {message.sender_name} •{" "}
                                                        {formatDate(
                                                            message.sent_date
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <Badge
                                                        className={getMessageTypeColor(
                                                            message.type
                                                        )}
                                                    >
                                                        {message.type
                                                            .charAt(0)
                                                            .toUpperCase() +
                                                            message.type.slice(
                                                                1
                                                            )}
                                                    </Badge>
                                                    {!message.is_read && (
                                                        <Badge className="bg-blue-100 text-blue-800">
                                                            New
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                {message.content}
                                            </p>
                                            {message.children &&
                                                message.children.length > 0 && (
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Related to:{" "}
                                                        {message.children.join(
                                                            ", "
                                                        )}
                                                    </p>
                                                )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground">
                                <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                                <h3 className="text-lg font-semibold mb-2">
                                    No Messages
                                </h3>
                                <p className="mb-4">
                                    You don't have any messages yet.
                                </p>
                                <Button>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Compose New Message
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Button variant="outline" className="h-16 flex-col">
                                <Mail className="h-5 w-5 mb-1" />
                                <span>Contact Teacher</span>
                            </Button>
                            <Button variant="outline" className="h-16 flex-col">
                                <Users className="h-5 w-5 mb-1" />
                                <span>School Office</span>
                            </Button>
                            <Button variant="outline" className="h-16 flex-col">
                                <Bell className="h-5 w-5 mb-1" />
                                <span>Notification Settings</span>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </GuardianLayout>
    );
}
