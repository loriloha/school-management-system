import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    CreditCard,
    ArrowLeft,
    Calendar,
    CheckCircle,
    AlertTriangle,
    Download,
} from "lucide-react";

export default function PaymentsStudent({
    child,
    feeStructures,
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

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount);
    };

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.payments.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Payments
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                {child.user.first_name}'s Fee Payments
                            </h2>
                            <p className="text-sm text-gray-600">
                                {child.class?.name} • Fee management and payment
                                history
                            </p>
                        </div>
                    </div>
                    <Button>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Make Payment
                    </Button>
                </div>
            }
        >
            <Head title={`${child.user.first_name}'s Payments`} />

            <div className="space-y-6">
                {/* Payment Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Due
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {formatCurrency(
                                            feeStructures.reduce(
                                                (sum, fee) => sum + fee.amount,
                                                0
                                            )
                                        )}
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
                                        Paid This Term
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {formatCurrency(
                                            paymentHistory
                                                .filter(
                                                    (p) => p.status === "paid"
                                                )
                                                .reduce(
                                                    (sum, payment) =>
                                                        sum +
                                                        payment.amount_paid,
                                                    0
                                                )
                                        )}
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
                                        Balance
                                    </p>
                                    <p className="text-2xl font-bold text-orange-600">
                                        {formatCurrency(
                                            feeStructures.reduce(
                                                (sum, fee) => sum + fee.amount,
                                                0
                                            ) -
                                                paymentHistory
                                                    .filter(
                                                        (p) =>
                                                            p.status === "paid"
                                                    )
                                                    .reduce(
                                                        (sum, payment) =>
                                                            sum +
                                                            payment.amount_paid,
                                                        0
                                                    )
                                        )}
                                    </p>
                                </div>
                                <CreditCard className="h-8 w-8 text-orange-500" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Fee Structures */}
                <Card>
                    <CardHeader>
                        <CardTitle>Fee Structure</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {feeStructures.length > 0 ? (
                            <div className="space-y-4">
                                {feeStructures.map((fee) => (
                                    <div
                                        key={fee.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                                <CreditCard className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">
                                                    {fee.fee_category.name}
                                                </h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {fee.frequency} • Due:{" "}
                                                    {new Date(
                                                        fee.due_date
                                                    ).toLocaleDateString()}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {fee.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold">
                                                {formatCurrency(fee.amount)}
                                            </p>
                                            <Button size="sm" className="mt-2">
                                                Pay Now
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No fee structure available</p>
                                <p className="text-sm mt-2">
                                    Fee structure will be provided by the school
                                    administration
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Payment History */}
                <Card>
                    <CardHeader>
                        <CardTitle>Payment History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {paymentHistory.length > 0 ? (
                            <div className="space-y-4">
                                {paymentHistory.map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div
                                                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                                    payment.status === "paid"
                                                        ? "bg-green-100 text-green-600"
                                                        : payment.status ===
                                                          "pending"
                                                        ? "bg-orange-100 text-orange-600"
                                                        : "bg-red-100 text-red-600"
                                                }`}
                                            >
                                                <CreditCard className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">
                                                    Invoice #
                                                    {payment.invoice_number}
                                                </h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {payment.fee_category} •{" "}
                                                    {new Date(
                                                        payment.payment_date
                                                    ).toLocaleDateString()}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Method:{" "}
                                                    {payment.payment_method}
                                                    {payment.transaction_id &&
                                                        ` • Transaction: ${payment.transaction_id}`}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold">
                                                {formatCurrency(
                                                    payment.amount_paid
                                                )}
                                            </p>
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
                                            {payment.reconciliation_data && (
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Reconciled
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No payment history</p>
                                <p className="text-sm mt-2">
                                    Payment records will appear here once
                                    payments are made
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex justify-between">
                    <Button variant="outline" asChild>
                        <Link href={route("guardian.children.show", child.id)}>
                            Back to Child Profile
                        </Link>
                    </Button>
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Download Statement
                    </Button>
                </div>
            </div>
        </GuardianLayout>
    );
}
