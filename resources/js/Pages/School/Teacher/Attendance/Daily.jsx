import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    ArrowLeft,
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    Users,
    Download,
    Edit,
} from "lucide-react";

export default function DailyAttendance({ class: classDetail, students, date, attendance_date }) {
    // Safe defaults
    const safeClassDetail = classDetail || { id: null, name: 'Unknown Class' };
    const safeStudents = students || [];
    const safeDate = date || '';
    const safeAttendanceDate = attendance_date || '';

    const getStatusColor = (status) => {
        switch (status) {
            case 'present':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'absent':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'late':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'excused':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'half_day':
                return 'bg-orange-100 text-orange-800 border-orange-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'present':
                return <CheckCircle className="h-4 w-4" />;
            case 'absent':
                return <XCircle className="h-4 w-4" />;
            case 'late':
                return <Clock className="h-4 w-4" />;
            case 'excused':
                return <AlertCircle className="h-4 w-4" />;
            case 'half_day':
                return <Clock className="h-4 w-4" />;
            default:
                return <AlertCircle className="h-4 w-4" />;
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'present':
                return 'Present';
            case 'absent':
                return 'Absent';
            case 'late':
                return 'Late';
            case 'excused':
                return 'Excused';
            case 'half_day':
                return 'Half Day';
            default:
                return 'Not Marked';
        }
    };

    // Calculate attendance statistics
    const totalStudents = safeStudents.length;
    const presentCount = safeStudents.filter(s => s.status === 'present').length;
    const absentCount = safeStudents.filter(s => s.status === 'absent').length;
    const lateCount = safeStudents.filter(s => s.status === 'late').length;
    const excusedCount = safeStudents.filter(s => s.status === 'excused').length;
    const halfDayCount = safeStudents.filter(s => s.status === 'half_day').length;
    const notMarkedCount = safeStudents.filter(s => !s.status || s.status === 'Not Marked').length;

    const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

    const isToday = safeDate === new Date().toISOString().split('T')[0];
    const canEdit = isToday; // Allow editing only for today's attendance

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route('teacher.attendance.history')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to History
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Daily Attendance - {safeClassDetail.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {safeAttendanceDate}
                            </p>
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        {canEdit && (
                            <Button asChild>
                                <Link
                                    href={route('teacher.attendance.today', { class: safeClassDetail.id })}
                                >
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Attendance
                                </Link>
                            </Button>
                        )}
                        <Button variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Daily Attendance - ${safeClassDetail.name}`} />

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <p className="text-2xl font-bold text-foreground">
                                {totalStudents}
                            </p>
                        </div>
                        <p className="text-sm text-muted-foreground">Total Students</p>
                    </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <p className="text-2xl font-bold text-green-600">
                                {presentCount}
                            </p>
                        </div>
                        <p className="text-sm text-green-600">Present</p>
                    </CardContent>
                </Card>

                <Card className="bg-red-50 border-red-200">
                    <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <XCircle className="h-4 w-4 text-red-600" />
                            <p className="text-2xl font-bold text-red-600">
                                {absentCount}
                            </p>
                        </div>
                        <p className="text-sm text-red-600">Absent</p>
                    </CardContent>
                </Card>

                <Card className="bg-yellow-50 border-yellow-200">
                    <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-yellow-600" />
                            <p className="text-2xl font-bold text-yellow-600">
                                {lateCount}
                            </p>
                        </div>
                        <p className="text-sm text-yellow-600">Late</p>
                    </CardContent>
                </Card>

                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <AlertCircle className="h-4 w-4 text-blue-600" />
                            <p className="text-2xl font-bold text-blue-600">
                                {excusedCount}
                            </p>
                        </div>
                        <p className="text-sm text-blue-600">Excused</p>
                    </CardContent>
                </Card>

                <Card className="bg-orange-50 border-orange-200">
                    <CardContent className="p-4 text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-orange-600" />
                            <p className="text-2xl font-bold text-orange-600">
                                {halfDayCount}
                            </p>
                        </div>
                        <p className="text-sm text-orange-600">Half Day</p>
                    </CardContent>
                </Card>
            </div>

            {/* Attendance Rate Card */}
            <Card className="mb-6">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">
                                Overall Attendance Rate
                            </h3>
                            <p className="text-muted-foreground">
                                {safeAttendanceDate} - {safeClassDetail.name}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className={`text-3xl font-bold ${
                                attendanceRate >= 90 ? 'text-green-600' :
                                attendanceRate >= 80 ? 'text-blue-600' :
                                attendanceRate >= 70 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                                {attendanceRate}%
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {presentCount} of {totalStudents} students present
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
                        <div
                            className={`h-3 rounded-full ${
                                attendanceRate >= 90 ? 'bg-green-500' :
                                attendanceRate >= 80 ? 'bg-blue-500' :
                                attendanceRate >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${attendanceRate}%` }}
                        ></div>
                    </div>
                </CardContent>
            </Card>

            {/* Students List */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Student Attendance Details
                    </CardTitle>
                    <Badge variant="outline">
                        {totalStudents} Students
                    </Badge>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Admission No.</TableHead>
                                <TableHead>Student Name</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Remarks</TableHead>
                                {canEdit && (
                                    <TableHead className="text-right">Actions</TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {safeStudents.length > 0 ? (
                                safeStudents.map((student) => (
                                    <TableRow key={student.id} className="hover:bg-muted/50">
                                        <TableCell className="font-mono text-sm">
                                            {student.admission_number || 'N/A'}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {student.name}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={getStatusColor(student.status)}
                                            >
                                                <div className="flex items-center space-x-1">
                                                    {getStatusIcon(student.status)}
                                                    <span>{getStatusText(student.status)}</span>
                                                </div>
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="max-w-xs">
                                            <p className="truncate text-sm text-muted-foreground">
                                                {student.remarks || 'No remarks'}
                                            </p>
                                        </TableCell>
                                        {canEdit && (
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route('teacher.attendance.today', {
                                                            class: safeClassDetail.id
                                                        })}
                                                    >
                                                        <Edit className="h-4 w-4 mr-2" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={canEdit ? 5 : 4}
                                        className="text-center py-8 text-muted-foreground"
                                    >
                                        <div className="flex flex-col items-center justify-center">
                                            <Users className="h-12 w-12 text-muted-foreground opacity-50 mb-4" />
                                            <h3 className="text-lg font-medium text-foreground mb-2">
                                                No Students Found
                                            </h3>
                                            <p className="text-muted-foreground">
                                                There are no students in this class.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* Not Marked Warning */}
                    {notMarkedCount > 0 && (
                        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-center">
                                <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
                                <div>
                                    <h4 className="text-sm font-medium text-yellow-800">
                                        Attendance Not Complete
                                    </h4>
                                    <p className="text-sm text-yellow-700 mt-1">
                                        {notMarkedCount} student{notMarkedCount !== 1 ? 's' : ''} have not been marked for attendance.
                                        {canEdit && (
                                            <span>
                                                {' '}
                                                <Link
                                                    href={route('teacher.attendance.today', {
                                                        class: safeClassDetail.id
                                                    })}
                                                    className="font-medium underline"
                                                >
                                                    Mark attendance now
                                                </Link>
                                                .
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between items-center mt-6">
                <Button variant="outline" asChild>
                    <Link href={route('teacher.attendance.history')}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to History
                    </Link>
                </Button>

                <div className="flex space-x-2">
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Export PDF
                    </Button>
                    {canEdit && (
                        <Button asChild>
                            <Link
                                href={route('teacher.attendance.today', {
                                    class: safeClassDetail.id
                                })}
                            >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Today's Attendance
                            </Link>
                        </Button>
                    )}
                </div>
            </div>
        </TeacherLayout>
    );
}
