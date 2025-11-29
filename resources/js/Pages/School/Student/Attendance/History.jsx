import StudentLayout from "@/Layouts/StudentLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Input } from "@/Components/UI/input";
import {
    Calendar,
    Search,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
} from "lucide-react";
import { useState } from "react";

export default function AttendanceHistory({ attendance, monthlyStats }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [filter, setFilter] = useState("all");

    const filteredAttendance = attendance.data.filter((record) => {
        const matchesSearch =
            record.class?.name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            record.date.includes(searchTerm);

        if (filter === "present")
            return matchesSearch && record.status === "present";
        if (filter === "absent")
            return matchesSearch && record.status === "absent";
        if (filter === "late") return matchesSearch && record.status === "late";
        if (filter === "excused")
            return matchesSearch && record.status === "excused";

        return matchesSearch;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case "present":
                return "bg-green-100 text-green-800 border-green-200";
            case "absent":
                return "bg-red-100 text-red-800 border-red-200";
            case "late":
                return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "excused":
                return "bg-blue-100 text-blue-800 border-blue-200";
            case "half_day":
                return "bg-purple-100 text-purple-800 border-purple-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "present":
                return <CheckCircle className="h-4 w-4" />;
            case "absent":
                return <XCircle className="h-4 w-4" />;
            case "late":
                return <Clock className="h-4 w-4" />;
            case "excused":
                return <AlertCircle className="h-4 w-4" />;
            case "half_day":
                return <Clock className="h-4 w-4" />;
            default:
                return <AlertCircle className="h-4 w-4" />;
        }
    };

    const getStatusText = (status) => {
        return status
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Attendance History
                </h2>
            }
        >
            <Head title="Attendance History" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Attendance History
                        </h1>
                        <p className="text-gray-600">
                            Complete record of your attendance
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={route("student.attendance.index")}>
                            <Calendar className="h-4 w-4 mr-2" />
                            Current Month
                        </Link>
                    </Button>
                </div>

                {/* Monthly Stats */}
                {monthlyStats && monthlyStats.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Monthly Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                                {monthlyStats.slice(0, 6).map((stat, index) => (
                                    <div
                                        key={index}
                                        className="text-center p-4 border rounded-lg"
                                    >
                                        <p className="text-sm font-medium text-gray-600">
                                            {stat.month}
                                        </p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">
                                            {stat.attendance_rate}%
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {stat.present_days}/
                                            {stat.total_days} days
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Filters and Search */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search by date or class..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant={
                                        filter === "all" ? "default" : "outline"
                                    }
                                    onClick={() => setFilter("all")}
                                >
                                    All
                                </Button>
                                <Button
                                    variant={
                                        filter === "present"
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setFilter("present")}
                                >
                                    Present
                                </Button>
                                <Button
                                    variant={
                                        filter === "absent"
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setFilter("absent")}
                                >
                                    Absent
                                </Button>
                                <Button
                                    variant={
                                        filter === "late"
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setFilter("late")}
                                >
                                    Late
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Attendance Records */}
                <Card>
                    <CardHeader>
                        <CardTitle>Attendance Records</CardTitle>
                        <CardDescription>
                            {filteredAttendance.length} records found
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {filteredAttendance.length > 0 ? (
                            <div className="space-y-4">
                                {filteredAttendance.map((record) => (
                                    <div
                                        key={record.id}
                                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div
                                                className={`p-3 rounded-lg ${
                                                    record.status === "present"
                                                        ? "bg-green-100 text-green-600"
                                                        : record.status ===
                                                          "absent"
                                                        ? "bg-red-100 text-red-600"
                                                        : record.status ===
                                                          "late"
                                                        ? "bg-yellow-100 text-yellow-600"
                                                        : "bg-blue-100 text-blue-600"
                                                }`}
                                            >
                                                {getStatusIcon(record.status)}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">
                                                    {new Date(
                                                        record.date
                                                    ).toLocaleDateString(
                                                        "en-US",
                                                        {
                                                            weekday: "long",
                                                            year: "numeric",
                                                            month: "long",
                                                            day: "numeric",
                                                        }
                                                    )}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    {record.class?.name ||
                                                        "Class not specified"}
                                                </p>
                                                {record.remarks && (
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {record.remarks}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className={getStatusColor(
                                                record.status
                                            )}
                                        >
                                            <span className="flex items-center gap-1">
                                                {getStatusIcon(record.status)}
                                                {getStatusText(record.status)}
                                            </span>
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Calendar className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    No attendance records found
                                </h3>
                                <p className="text-gray-600">
                                    {searchTerm || filter !== "all"
                                        ? "Try adjusting your search or filter criteria."
                                        : "No attendance records available."}
                                </p>
                                {(searchTerm || filter !== "all") && (
                                    <Button
                                        variant="outline"
                                        className="mt-4"
                                        onClick={() => {
                                            setSearchTerm("");
                                            setFilter("all");
                                        }}
                                    >
                                        Clear filters
                                    </Button>
                                )}
                            </div>
                        )}

                        {/* Pagination */}
                        {attendance.links && attendance.links.length > 3 && (
                            <div className="flex justify-center mt-6">
                                <div className="flex gap-2">
                                    {attendance.links.map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={
                                                link.active
                                                    ? "default"
                                                    : "outline"
                                            }
                                            size="sm"
                                            disabled={!link.url}
                                            asChild={!!link.url}
                                        >
                                            {link.url ? (
                                                <Link href={link.url}>
                                                    {link.label
                                                        .replace("&laquo;", "«")
                                                        .replace(
                                                            "&raquo;",
                                                            "»"
                                                        )}
                                                </Link>
                                            ) : (
                                                <span>
                                                    {link.label
                                                        .replace("&laquo;", "«")
                                                        .replace(
                                                            "&raquo;",
                                                            "»"
                                                        )}
                                                </span>
                                            )}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </StudentLayout>
    );
}
