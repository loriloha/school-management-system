import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Textarea } from "@/Components/UI/textarea";
import {
    MessageSquare,
    ArrowLeft,
    Calendar,
    User,
    Reply,
    Forward,
    Paperclip,
} from "lucide-react";

export default function MessagesShow({ message }) {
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
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.messages.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Inbox
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                Message Details
                            </h2>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                            <Reply className="w-4 h-4 mr-2" />
                            Reply
                        </Button>
                        <Button variant="outline" size="sm">
                            <Forward className="w-4 h-4 mr-2" />
                            Forward
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Message: ${message.subject}`} />

            <div className="space-y-6">
                {/* Message Header */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start space-x-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                    <MessageSquare className="h-6 w-6" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold">
                                        {message.subject}
                                    </h1>
                                    <div className="flex items-center space-x-4 mt-2">
                                        <div className="flex items-center space-x-2">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm">
                                                From: {message.sender_name}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm">
                                                {formatDate(message.sent_date)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <Badge
                                className={getMessageTypeColor(message.type)}
                            >
                                {message.type.charAt(0).toUpperCase() +
                                    message.type.slice(1)}
                            </Badge>
                        </div>

                        {/* Related Children */}
                        {message.children && message.children.length > 0 && (
                            <div className="mb-4">
                                <p className="text-sm font-medium text-muted-foreground mb-2">
                                    Related to:
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {message.children.map((child, index) => (
                                        <Badge key={index} variant="outline">
                                            {child}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Message Content */}
                <Card>
                    <CardHeader>
                        <CardTitle>Message Content</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="prose max-w-none">
                            <p className="whitespace-pre-wrap">
                                {message.content}
                            </p>
                        </div>

                        {/* Attachments */}
                        {message.attachments &&
                            message.attachments.length > 0 && (
                                <div className="mt-6">
                                    <h4 className="font-semibold mb-3">
                                        Attachments
                                    </h4>
                                    <div className="space-y-2">
                                        {message.attachments.map(
                                            (attachment, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center space-x-3 p-3 border rounded-lg"
                                                >
                                                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                                                    <span className="flex-1">
                                                        {attachment.name}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        Download
                                                    </Button>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            )}
                    </CardContent>
                </Card>

                {/* Reply Section */}
                <Card>
                    <CardHeader>
                        <CardTitle>Reply to Message</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <Textarea
                                placeholder="Type your reply here..."
                                rows={6}
                                className="resize-none"
                            />
                            <div className="flex justify-between">
                                <div className="flex space-x-2">
                                    <Button variant="outline" size="sm">
                                        <Paperclip className="w-4 h-4 mr-2" />
                                        Attach File
                                    </Button>
                                </div>
                                <div className="flex space-x-2">
                                    <Button variant="outline">Cancel</Button>
                                    <Button>
                                        <Reply className="w-4 h-4 mr-2" />
                                        Send Reply
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Message Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Message Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Button variant="outline" className="h-16 flex-col">
                                <Reply className="h-5 w-5 mb-1" />
                                <span>Reply</span>
                            </Button>
                            <Button variant="outline" className="h-16 flex-col">
                                <Forward className="h-5 w-5 mb-1" />
                                <span>Forward</span>
                            </Button>
                            <Button variant="outline" className="h-16 flex-col">
                                <Paperclip className="h-5 w-5 mb-1" />
                                <span>Save</span>
                            </Button>
                            <Button
                                variant="outline"
                                className="h-16 flex-col text-red-600"
                            >
                                <span>Delete</span>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </GuardianLayout>
    );
}
