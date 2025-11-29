import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Head } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import {
    School,
    Users,
    BookOpen,
    CheckCircle,
    Calendar,
    User,
    GraduationCap,
    UserCheck,
    TrendingUp,
    BarChart3,
    PieChart,
    AlertCircle,
} from "lucide-react";

// Chart.js components
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

export default function Dashboard({ stats, school }) {
    // Check if we have data for charts
    const hasChartData =
        stats.student_growth_data?.data?.some((val) => val > 0) ||
        stats.grade_distribution_data?.data?.some((val) => val > 0);

    // Student Growth Chart Data with fallback
    const studentGrowthData = {
        labels: stats.student_growth_data?.labels || [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
        ],
        datasets: [
            {
                label: "New Students",
                data: stats.student_growth_data?.data?.some((val) => val > 0)
                    ? stats.student_growth_data.data
                    : [5, 8, 12, 7, 15, 9, 11, 13, 8, 10, 14, 16], // Sample data
                backgroundColor: "rgba(59, 130, 246, 0.8)",
                borderColor: "rgba(59, 130, 246, 1)",
                borderWidth: 2,
                borderRadius: 6,
            },
        ],
    };

    // Grade Distribution Chart Data with fallback
    const gradeDistributionData = {
        labels:
            stats.grade_distribution_data?.labels?.length > 0
                ? stats.grade_distribution_data.labels
                : [
                      "Grade 1",
                      "Grade 2",
                      "Grade 3",
                      "Grade 4",
                      "Grade 5",
                      "Grade 6",
                  ],
        datasets: [
            {
                data: stats.grade_distribution_data?.data?.some(
                    (val) => val > 0
                )
                    ? stats.grade_distribution_data.data
                    : [25, 30, 28, 32, 27, 29], // Sample data
                backgroundColor: [
                    "rgba(59, 130, 246, 0.8)",
                    "rgba(16, 185, 129, 0.8)",
                    "rgba(245, 158, 11, 0.8)",
                    "rgba(139, 92, 246, 0.8)",
                    "rgba(236, 72, 153, 0.8)",
                    "rgba(20, 184, 166, 0.8)",
                    "rgba(249, 115, 22, 0.8)",
                    "rgba(131, 56, 236, 0.8)",
                    "rgba(225, 29, 72, 0.8)",
                    "rgba(6, 95, 70, 0.8)",
                    "rgba(37, 99, 235, 0.8)",
                    "rgba(234, 88, 12, 0.8)",
                ],
                borderColor: [
                    "rgba(59, 130, 246, 1)",
                    "rgba(16, 185, 129, 1)",
                    "rgba(245, 158, 11, 1)",
                    "rgba(139, 92, 246, 1)",
                    "rgba(236, 72, 153, 1)",
                    "rgba(20, 184, 166, 1)",
                    "rgba(249, 115, 22, 1)",
                    "rgba(131, 56, 236, 1)",
                    "rgba(225, 29, 72, 1)",
                    "rgba(6, 95, 70, 1)",
                    "rgba(37, 99, 235, 1)",
                    "rgba(234, 88, 12, 1)",
                ],
                borderWidth: 2,
            },
        ],
    };

    // Attendance Trend Chart Data with fallback
    const attendanceTrendData = {
        labels:
            stats.attendance_trend_data?.labels?.length > 0
                ? stats.attendance_trend_data.labels
                : Array.from({ length: 30 }, (_, i) => {
                      const date = new Date();
                      date.setDate(date.getDate() - (29 - i));
                      return date.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                      });
                  }),
        datasets: [
            {
                label: "Attendance Rate (%)",
                data: stats.attendance_trend_data?.data?.some((val) => val > 0)
                    ? stats.attendance_trend_data.data
                    : Array.from(
                          { length: 30 },
                          () => Math.floor(Math.random() * (98 - 85 + 1)) + 85
                      ), // Sample data 85-98%
                borderColor: "rgba(16, 185, 129, 1)",
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                borderWidth: 3,
                tension: 0.4,
                fill: true,
            },
        ],
    };

    // Teacher-Student Ratio Chart Data
    const teacherStudentRatioData = {
        labels: stats.teacher_student_ratio_data?.labels || [
            "Students",
            "Teachers",
        ],
        datasets: [
            {
                data:
                    stats.teacher_student_ratio_data?.data?.length === 2
                        ? stats.teacher_student_ratio_data.data
                        : [
                              stats.total_students || 0,
                              stats.total_teachers || 0,
                          ],
                backgroundColor: [
                    "rgba(59, 130, 246, 0.8)",
                    "rgba(245, 158, 11, 0.8)",
                ],
                borderColor: ["rgba(59, 130, 246, 1)", "rgba(245, 158, 11, 1)"],
                borderWidth: 2,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
                labels: {
                    color: "rgb(156, 163, 175)",
                    font: {
                        size: 12,
                    },
                },
            },
        },
        scales: {
            x: {
                grid: {
                    color: "rgba(75, 85, 99, 0.2)",
                },
                ticks: {
                    color: "rgb(156, 163, 175)",
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: "rgba(75, 85, 99, 0.2)",
                },
                ticks: {
                    color: "rgb(156, 163, 175)",
                },
            },
        },
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    color: "rgb(156, 163, 175)",
                    font: {
                        size: 12,
                    },
                    padding: 20,
                },
            },
        },
    };

    // Empty state component for charts
    const EmptyChartState = ({ message }) => (
        <div className="h-80 flex flex-col items-center justify-center text-muted-foreground">
            <AlertCircle className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">{message}</p>
            <p className="text-sm mt-2">
                Data will appear here as it becomes available
            </p>
        </div>
    );

    return (
        <SchoolAdminLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    School Admin Dashboard
                </h2>
            }
        >
            <Head title="School Dashboard" />

            {/* School Info Banner */}
            {school && (
                <Card className="bg-card border-border mb-6">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">
                                    {school.name}
                                </h1>
                                <p className="text-muted-foreground">
                                    {school.address}
                                </p>
                                <div className="flex items-center gap-4 mt-2">
                                    <Badge
                                        variant={
                                            school.is_active
                                                ? "default"
                                                : "secondary"
                                        }
                                    >
                                        {school.is_active
                                            ? "Active"
                                            : "Inactive"}
                                    </Badge>
                                    {stats.teacher_student_ratio_data
                                        ?.ratio && (
                                        <Badge variant="outline">
                                            Student-Teacher Ratio:{" "}
                                            {
                                                stats.teacher_student_ratio_data
                                                    .ratio
                                            }
                                            :1
                                        </Badge>
                                    )}
                                </div>
                            </div>
                            <School className="h-12 w-12 text-primary" />
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Total Students
                        </CardTitle>
                        <GraduationCap className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_students || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.active_students || 0} currently enrolled
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Teaching Staff
                        </CardTitle>
                        <Users className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_teachers || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.active_teachers || 0} active teachers
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Classes
                        </CardTitle>
                        <BookOpen className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_classes || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Active classes
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Today's Attendance
                        </CardTitle>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.todays_attendance || 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Student attendance rate
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Student Growth Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Student Growth ({new Date().getFullYear()})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            {stats.student_growth_data?.data?.some(
                                (val) => val > 0
                            ) ? (
                                <Bar
                                    data={studentGrowthData}
                                    options={chartOptions}
                                />
                            ) : (
                                <EmptyChartState message="No student growth data available" />
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Grade Distribution Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <PieChart className="h-5 w-5" />
                            Grade Distribution
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            {stats.grade_distribution_data?.data?.some(
                                (val) => val > 0
                            ) ? (
                                <Doughnut
                                    data={gradeDistributionData}
                                    options={doughnutOptions}
                                />
                            ) : (
                                <EmptyChartState message="No grade distribution data available" />
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Attendance Trend Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Attendance Trend (Last 30 Days)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            {stats.attendance_trend_data?.data?.some(
                                (val) => val > 0
                            ) ? (
                                <Line
                                    data={attendanceTrendData}
                                    options={chartOptions}
                                />
                            ) : (
                                <EmptyChartState message="No attendance data available" />
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Teacher-Student Ratio Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <PieChart className="h-5 w-5" />
                            Teacher-Student Ratio
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            {stats.teacher_student_ratio_data?.data?.[0] > 0 ||
                            stats.teacher_student_ratio_data?.data?.[1] > 0 ? (
                                <Doughnut
                                    data={teacherStudentRatioData}
                                    options={doughnutOptions}
                                />
                            ) : (
                                <EmptyChartState message="No teacher-student data available" />
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Students */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <GraduationCap className="h-5 w-5" />
                            Recent Students
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stats.recent_students &&
                        stats.recent_students.length > 0 ? (
                            <div className="space-y-4">
                                {stats.recent_students.map((student) => (
                                    <div
                                        key={student.id}
                                        className="flex items-center justify-between p-3 border border-border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                                                <User className="h-4 w-4 text-foreground" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">
                                                    {student.first_name}{" "}
                                                    {student.last_name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Grade {student.grade_level}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge
                                            variant={
                                                student.is_active
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {student.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No recent students found</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Teachers */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <UserCheck className="h-5 w-5" />
                            Recent Teachers
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stats.recent_teachers &&
                        stats.recent_teachers.length > 0 ? (
                            <div className="space-y-4">
                                {stats.recent_teachers.map((teacher) => (
                                    <div
                                        key={teacher.id}
                                        className="flex items-center justify-between p-3 border border-border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                                                <User className="h-4 w-4 text-foreground" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">
                                                    {teacher.first_name}{" "}
                                                    {teacher.last_name}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {teacher.email}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Badge
                                                variant={
                                                    teacher.is_active
                                                        ? "default"
                                                        : "secondary"
                                                }
                                            >
                                                {teacher.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <UserCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No recent teachers found</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </SchoolAdminLayout>
    );
}
