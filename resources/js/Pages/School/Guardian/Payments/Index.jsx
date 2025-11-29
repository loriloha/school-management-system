import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    CreditCard,
    Users,
    Calendar,
    CheckCircle,
    AlertTriangle,
    TrendingUp,
} from "lucide-react";

export default function PaymentsIndex({
    children,
    upcomingPayments,
    paymentHistory,
}) {
    const getPaymentStatusColor = (status) => {
        switch (status) {
            case "paid":
                return "bg-green-100 text-green-800 border-green-200";
            case "pending":
                return "bg-orange-100 text-orange-800 border-orange-200";
            case "overdue":
                return "bg-red-100 text-red-800 border-red-200";
            default:
                return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Fee Payments
                </h2>
            }
        >
            <Head title="Fee Payments" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Fee Management
                                </h1>
                                <p className="text-white/80 mt-2">
                                    Manage and track fee payments for your
                                    children
                                </p>
                            </div>
                            <CreditCard className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Payment Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Due
                                    </p>
                                    <p className="text-2xl font-bold">
                                        $1,250.00
                                    </p>
                                </div>
                                <AlertTriangle className="h-8 w-8 text-orange-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Paid This Term
                                    </p>
                                    <p className="text-2xl font-bold">
                                        $750.00
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Overdue
                                    </p>
                                    <p className="text-2xl font-bold">
                                        $200.00
                                    </p>
                                </div>
                                <AlertTriangle className="h-8 w-8 text-red-500" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Next Due
                                    </p>
                                    <p className="text-2xl font-bold">
                                        $300.00
                                    </p>
                                </div>
                                <Calendar className="h-8 w-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Upcoming Payments */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Upcoming Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {upcomingPayments.length > 0 ? (
                            <div className="space-y-4">
                                {upcomingPayments.map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                                                <CreditCard className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="font-semibold">
                                                    {payment.fee_category}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {payment.student_name} •
                                                    Due: {payment.due_date}
                                                </p>
                                                <p className="text-sm font-medium">
                                                    Amount: ${payment.amount}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <Badge
                                                className={getPaymentStatusColor(
                                                    payment.status
                                                )}
                                            >
                                                {payment.status
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    payment.status.slice(1)}
                                            </Badge>
                                            <Button size="sm" className="mt-2">
                                                Pay Now
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No upcoming payments</p>
                                <p className="text-sm mt-2">
                                    All fees are paid up to date!
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Children Payment Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {children.map((child) => (
                        <Card
                            key={child.id}
                            className="hover:shadow-lg transition-shadow"
                        >
                            <CardContent className="p-6">
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="w-16 h-16 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white text-lg font-bold">
                                        {child.user.first_name[0]}
                                        {child.user.last_name[0]}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-semibold">
                                            {child.user.first_name}{" "}
                                            {child.user.last_name}
                                        </h3>
                                        <p className="text-muted-foreground">
                                            {child.class?.name} • Grade{" "}
                                            {child.grade_level}
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Stats */}
                                <div className="space-y-3 mb-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">
                                            Term Balance:
                                        </span>
                                        <span className="font-semibold text-green-600">
                                            $0.00
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">
                                            Next Payment:
                                        </span>
                                        <span className="font-semibold">
                                            $150.00
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">
                                            Due Date:
                                        </span>
                                        <span className="text-sm">
                                            15 Dec 2024
                                        </span>
                                    </div>
                                </div>

                                <Button className="w-full" asChild>
                                    <Link
                                        href={route(
                                            "guardian.payments.student",
                                            child.id
                                        )}
                                    >
                                        <CreditCard className="w-4 h-4 mr-2" />
                                        View Payment Details
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Empty State */}
                {children.length === 0 && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                                No Children Found
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                There are no children registered under your
                                account yet.
                            </p>
                            <Button asChild>
                                <Link href={route("guardian.dashboard")}>
                                    Back to Dashboard
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </GuardianLayout>
    );
}
