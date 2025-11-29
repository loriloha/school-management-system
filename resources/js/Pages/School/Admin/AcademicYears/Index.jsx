import React from "react";
import { Head, Link, usePage, router } from "@inertiajs/react";
import { useState } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Button } from "@/Components/UI/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import { Pencil, Trash2, Calendar, Plus, Star } from "lucide-react";
import { toast } from "sonner";
export default function Index({ academicYears }) {
    const { flash } = usePage().props;
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    // Show toast messages
    React.useEffect(() => {
        if (flash.success) {
            toast.success(flash.success);
        }
        if (flash.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const showConfirmation = (config) => {
        setDialogState({
            open: true,
            title: config.title,
            message: config.message,
            variant: config.variant || "default",
            confirmText: config.confirmText || "Confirm",
            cancelText: config.cancelText || "Cancel",
            onConfirm: config.onConfirm,
            isLoading: false,
        });
    };

    const handleSetCurrent = (academicYear) => {
        showConfirmation({
            title: "Set Current Academic Year",
            message: `Are you sure you want to set "${academicYear.year_name}" as the current academic year? This will update all system references to use this academic year.`,
            variant: "default",
            confirmText: "Set as Current",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.post(
                    route(
                        "school-admin.academic-years.set-current",
                        academicYear.id
                    ),
                    {
                        onSuccess: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                open: false,
                                isLoading: false,
                            }));
                        },
                        onError: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                isLoading: false,
                            }));
                        },
                        onFinish: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                isLoading: false,
                            }));
                        },
                    }
                );
            },
        });
    };

    const handleDelete = (academicYear) => {
        showConfirmation({
            title: "Delete Academic Year",
            message: `Are you sure you want to delete "${academicYear.year_name}"? This action cannot be undone and all associated data will be permanently removed.`,
            variant: "destructive",
            confirmText: "Delete Academic Year",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route(
                        "school-admin.academic-years.destroy",
                        academicYear.id
                    ),
                    {
                        onSuccess: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                open: false,
                                isLoading: false,
                            }));
                        },
                        onError: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                isLoading: false,
                            }));
                        },
                        onFinish: () => {
                            setDialogState((prev) => ({
                                ...prev,
                                isLoading: false,
                            }));
                        },
                    }
                );
            },
        });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    return (
        <SchoolAdminLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-[#1D437F]">
                            Academic Years
                        </h2>
                        <p className="text-[#AAABAB]">
                            Manage your school's academic years
                        </p>
                    </div>
                    <Button asChild className="bg-[#1D437F] hover:bg-[#469FC9]">
                        <Link
                            href={route("school-admin.academic-years.create")}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Academic Year
                        </Link>
                    </Button>
                </div>
            }
        >
            <Head title="Academic Years" />

            {/* Confirmation Dialog */}
            <ConfirmationDialog
                open={dialogState.open}
                onOpenChange={(open) =>
                    setDialogState((prev) => ({ ...prev, open }))
                }
                title={dialogState.title}
                message={dialogState.message}
                variant={dialogState.variant}
                confirmText={dialogState.confirmText}
                cancelText={dialogState.cancelText}
                onConfirm={dialogState.onConfirm}
                isLoading={dialogState.isLoading}
            />

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <Calendar className="w-6 h-6 mr-2 text-[#1D437F]" />
                        Academic Years
                    </CardTitle>
                    <CardDescription>
                        Manage academic years and set the current active year
                        for your school
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {academicYears.length === 0 ? (
                        <div className="text-center py-8">
                            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                No academic years
                            </h3>
                            <p className="text-gray-500 mb-4">
                                Get started by creating your first academic
                                year.
                            </p>
                            <Button
                                asChild
                                className="bg-[#1D437F] hover:bg-[#469FC9]"
                            >
                                <Link
                                    href={route(
                                        "school-admin.academic-years.create"
                                    )}
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Academic Year
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Year Name</TableHead>
                                    <TableHead>Start Date</TableHead>
                                    <TableHead>End Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {academicYears.map((year) => (
                                    <TableRow key={year.id}>
                                        <TableCell className="font-medium">
                                            {year.year_name}
                                        </TableCell>
                                        <TableCell>
                                            {formatDate(year.start_date)}
                                        </TableCell>
                                        <TableCell>
                                            {formatDate(year.end_date)}
                                        </TableCell>
                                        <TableCell>
                                            {year.is_current ? (
                                                <Badge className="bg-green-500">
                                                    Current
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    Inactive
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end space-x-2">
                                                {!year.is_current && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleSetCurrent(
                                                                year
                                                            )
                                                        }
                                                        className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
                                                    >
                                                        <Star className="w-4 h-4 mr-1" />
                                                        Set Current
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route(
                                                            "school-admin.academic-years.edit",
                                                            year.id
                                                        )}
                                                    >
                                                        <Pencil className="w-4 h-4 mr-1" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                                {!year.is_current && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleDelete(year)
                                                        }
                                                        className="text-red-600 border-red-200 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-1" />
                                                        Delete
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </SchoolAdminLayout>
    );
}
