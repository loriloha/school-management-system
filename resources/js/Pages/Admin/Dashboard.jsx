import AdminLayout from "@/Layouts/AdminLayout";
import { Head } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import {
    School,
    Users,
    CheckCircle,
    Server,
    User,
    Shield,
    UserCheck,
    TrendingUp,
    BarChart3,
    PieChart,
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

export default function Dashboard({ stats }) {
    // School Growth Chart Data
    const schoolGrowthData = {
        labels: stats.school_growth_data?.labels || [],
        datasets: [
            {
                label: "New Schools",
                data: stats.school_growth_data?.data || [],
                backgroundColor: "rgba(59, 130, 246, 0.8)",
                borderColor: "rgba(59, 130, 246, 1)",
                borderWidth: 2,
                borderRadius: 6,
            },
        ],
    };

    // User Distribution Chart Data
    const userDistributionData = {
        labels: stats.user_distribution_data?.labels || [],
        datasets: [
            {
                data: stats.user_distribution_data?.data || [],
                backgroundColor: stats.user_distribution_data?.colors || [
                    "rgba(59, 130, 246, 0.8)",
                    "rgba(16, 185, 129, 0.8)",
                    "rgba(245, 158, 11, 0.8)",
                    "rgba(139, 92, 246, 0.8)",
                ],
                borderColor: stats.user_distribution_data?.colors?.map(
                    (color) => color.replace("0.8", "1")
                ) || [
                    "rgba(59, 130, 246, 1)",
                    "rgba(16, 185, 129, 1)",
                    "rgba(245, 158, 11, 1)",
                    "rgba(139, 92, 246, 1)",
                ],
                borderWidth: 2,
            },
        ],
    };

    // School Status Chart Data
    const schoolStatusData = {
        labels: stats.school_status_data?.labels || [],
        datasets: [
            {
                data: stats.school_status_data?.data || [],
                backgroundColor: stats.school_status_data?.colors || [
                    "rgba(16, 185, 129, 0.8)",
                    "rgba(239, 68, 68, 0.8)",
                ],
                borderColor: stats.school_status_data?.colors?.map((color) =>
                    color.replace("0.8", "1")
                ) || ["rgba(16, 185, 129, 1)", "rgba(239, 68, 68, 1)"],
                borderWidth: 2,
            },
        ],
    };

    // Monthly Users Chart Data
    const monthlyUsersData = {
        labels: stats.monthly_users_data?.labels || [],
        datasets: [
            {
                label: "New Users",
                data: stats.monthly_users_data?.data || [],
                borderColor: "rgba(139, 92, 246, 1)",
                backgroundColor: "rgba(139, 92, 246, 0.1)",
                borderWidth: 3,
                tension: 0.4,
                fill: true,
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

    return (
        <AdminLayout
            header={
                <h2 className="font-semibold text-xl text-foreground leading-tight">
                    Admin Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Total Schools
                        </CardTitle>
                        <School className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_schools}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats.active_schools} active schools
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Total Users
                        </CardTitle>
                        <Users className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total_users}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All platform users
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            Active Schools
                        </CardTitle>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.active_schools}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Currently active
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-foreground">
                            System Status
                        </CardTitle>
                        <Server className="h-5 w-5 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">
                            Operational
                        </div>
                        <p className="text-xs text-muted-foreground">
                            All systems normal
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* School Growth Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            School Growth ({new Date().getFullYear()})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <Bar
                                data={schoolGrowthData}
                                options={chartOptions}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* User Distribution Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <PieChart className="h-5 w-5" />
                            User Distribution
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <Doughnut
                                data={userDistributionData}
                                options={doughnutOptions}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Monthly Users Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Monthly User Growth ({new Date().getFullYear()})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <Line
                                data={monthlyUsersData}
                                options={chartOptions}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* School Status Chart */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="text-foreground flex items-center gap-2">
                            <PieChart className="h-5 w-5" />
                            School Status Overview
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <Doughnut
                                data={schoolStatusData}
                                options={doughnutOptions}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Users */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-foreground flex items-center gap-2">
                        <UserCheck className="h-5 w-5" />
                        Recent School Admins
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {stats.recent_users &&
                            stats.recent_users.map((user) => (
                                <div
                                    key={user.id}
                                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                                            <Shield className="h-4 w-4 text-foreground" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {user.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {user.email}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {user.school_name}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Badge
                                            variant={
                                                user.is_active
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {user.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </Badge>
                                        <Badge
                                            variant="outline"
                                            className="capitalize"
                                        >
                                            {user.role.replace("_", " ")}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                    </div>
                </CardContent>
            </Card>
        </AdminLayout>
    );
}
