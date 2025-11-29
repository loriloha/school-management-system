import { Head, Link, usePage, router } from "@inertiajs/react";
import { useState } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Badge } from "@/Components/UI/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/UI/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/UI/dropdown-menu";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    Search,
    Plus,
    MoreHorizontal,
    Eye,
    Edit,
    Trash2,
    Users,
    RotateCcw,
    User,
    GraduationCap,
    Phone,
    Mail,
} from "lucide-react";

export default function Index({
    teachers,
    filters,
    employmentTypes,
    statusOptions,
}) {
    const { auth } = usePage().props;
    const [searchValue, setSearchValue] = useState(filters.search || "");
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const getStatusVariant = (status) => {
        const variants = {
            active: "default",
            inactive: "secondary",
            on_leave: "outline",
            terminated: "destructive",
        };
        return variants[status] || "secondary";
    };

    const getEmploymentTypeVariant = (type) => {
        const variants = {
            full_time: "default",
            part_time: "secondary",
            contract: "outline",
            substitute: "destructive",
        };
        return variants[type] || "secondary";
    };

    // Handle filter changes properly with state preservation
    const handleFilterChange = (key, value) => {
        const newFilters = {
            ...filters,
            [key]: value === "all" ? "" : value,
        };
        
        // Remove the key if value is empty
        if (newFilters[key] === "") {
            delete newFilters[key];
        }
        
        router.get(route("school-admin.teachers.index"), newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    // Handle search with proper state preservation
    const handleSearch = () => {
        const newFilters = { ...filters };
        
        if (searchValue) {
            newFilters.search = searchValue;
        } else {
            delete newFilters.search;
        }
        
        router.get(route("school-admin.teachers.index"), newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    // Handle search input changes
    const handleSearchInputChange = (value) => {
        setSearchValue(value);
    };

    // Handle search on Enter key
    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    // Reset all filters
    const handleReset = () => {
        setSearchValue("");
        router.get(route("school-admin.teachers.index"), {}, {
            preserveState: true,
            replace: true,
        });
    };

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

    const handleDeleteTeacher = (teacher) => {
        showConfirmation({
            title: "Delete Teacher",
            message: `Are you sure you want to delete "${
                teacher.user?.first_name || "N/A"
            } ${
                teacher.user?.last_name || ""
            }"? This action cannot be undone and all associated data will be permanently removed.`,
            variant: "destructive",
            confirmText: "Delete Teacher",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route("school-admin.teachers.destroy", teacher.id),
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

    const getProfileImageUrl = (user) => {
        if (user?.profile_img) {
            return `/storage/${user.profile_img}`;
        }
        return null;
    };

    const formatSalary = (salary) => {
        if (!salary) return "Not set";
        return `${Number(salary).toLocaleString()} birr`;
    };

    return (
        <SchoolAdminLayout
            header={
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Teacher Management
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all teachers in your school
                        </p>
                    </div>
                    <Button asChild className="sm:self-start">
                        <Link href={route("school-admin.teachers.create")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Teacher
                        </Link>
                    </Button>
                </div>
            }
        >
            <Head title="Teachers" />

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

            {/* Filters */}
            <Card className="mb-6">
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 flex gap-2">
                            <div className="flex-1 relative min-w-0">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search by name, email, or employee ID..."
                                    value={searchValue}
                                    onChange={(e) => handleSearchInputChange(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    className="pl-10"
                                />
                            </div>
                            <Button onClick={handleSearch}>
                                Search
                            </Button>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 sm:flex-shrink-0">
                            {/* Employment Type Select */}
                            <Select
                                value={filters.employment_type || "all"}
                                onValueChange={(value) =>
                                    handleFilterChange("employment_type", value)
                                }
                            >
                                <SelectTrigger className="w-full sm:w-[140px]">
                                    <SelectValue placeholder="Employment" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Types
                                    </SelectItem>
                                    {Object.entries(employmentTypes || {}).map(
                                        ([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        )
                                    )}
                                </SelectContent>
                            </Select>

                            {/* Status Select */}
                            <Select
                                value={filters.status || "all"}
                                onValueChange={(value) =>
                                    handleFilterChange("status", value)
                                }
                            >
                                <SelectTrigger className="w-full sm:w-[120px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    {Object.entries(statusOptions || {}).map(
                                        ([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        )
                                    )}
                                </SelectContent>
                            </Select>

                            <Button
                                variant="outline"
                                onClick={handleReset}
                                className="sm:w-auto"
                            >
                                <RotateCcw className="w-4 h-4" />
                                <span className="sr-only sm:not-sr-only sm:ml-2">
                                    Reset
                                </span>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Teachers Table */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Users className="w-5 h-5" />
                        Teachers ({teachers?.total || 0})
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-4">Teacher</TableHead>
                                <TableHead>Employee ID</TableHead>
                                <TableHead>Qualification</TableHead>
                                <TableHead>Employment</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="pr-4 text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {teachers?.data?.length > 0 ? (
                                teachers.data.map((teacher) => {
                                    const profileImageUrl = getProfileImageUrl(
                                        teacher.user
                                    );

                                    return (
                                        <TableRow key={teacher.id}>
                                            <TableCell className="pl-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                                                        {profileImageUrl ? (
                                                            <img
                                                                src={
                                                                    profileImageUrl
                                                                }
                                                                alt={`${teacher.user?.first_name} ${teacher.user?.last_name}`}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <User className="h-4 w-4 text-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-medium text-foreground">
                                                            {teacher.user
                                                                ?.first_name ||
                                                                "N/A"}{" "}
                                                            {teacher.user
                                                                ?.last_name ||
                                                                ""}
                                                        </p>
                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                                            <Mail className="w-3 h-3" />
                                                            <span className="truncate">
                                                                {teacher.user
                                                                    ?.email ||
                                                                    "No email"}
                                                            </span>
                                                        </div>
                                                        {teacher.user
                                                            ?.phone && (
                                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                                                <Phone className="w-3 h-3" />
                                                                <span>
                                                                    {
                                                                        teacher
                                                                            .user
                                                                            .phone
                                                                    }
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className="font-mono text-xs"
                                                >
                                                    {teacher.employee_id ||
                                                        "N/A"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <GraduationCap className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                                                    <span className="text-sm capitalize">
                                                        {teacher.qualification
                                                            ? teacher.qualification
                                                                  .split("_")
                                                                  .map(
                                                                      (word) =>
                                                                          word
                                                                              .charAt(
                                                                                  0
                                                                              )
                                                                              .toUpperCase() +
                                                                          word.slice(
                                                                              1
                                                                          )
                                                                  )
                                                                  .join(" ")
                                                            : "N/A"}
                                                    </span>
                                                </div>
                                                {teacher.specialization && (
                                                    <p className="text-xs text-muted-foreground mt-1 truncate">
                                                        {teacher.specialization}
                                                    </p>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <Badge
                                                        variant={getEmploymentTypeVariant(
                                                            teacher.employment_type
                                                        )}
                                                        className="text-xs"
                                                    >
                                                        {employmentTypes?.[
                                                            teacher
                                                                .employment_type
                                                        ] ||
                                                            teacher.employment_type ||
                                                            "N/A"}
                                                    </Badge>
                                                    {teacher.salary && (
                                                        <p className="text-xs font-medium text-green-600">
                                                            {formatSalary(
                                                                teacher.salary
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <Badge
                                                        variant={getStatusVariant(
                                                            teacher.status
                                                        )}
                                                        className="text-xs"
                                                    >
                                                        {statusOptions?.[
                                                            teacher.status
                                                        ] ||
                                                            teacher.status ||
                                                            "Unknown"}
                                                    </Badge>
                                                    {teacher.joining_date && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {new Date(
                                                                teacher.joining_date
                                                            ).toLocaleDateString()}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell className="pr-4 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>
                                                            Actions
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={route(
                                                                    "school-admin.teachers.show",
                                                                    teacher.id
                                                                )}
                                                            >
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                View Details
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            asChild
                                                        >
                                                            <Link
                                                                href={route(
                                                                    "school-admin.teachers.edit",
                                                                    teacher.id
                                                                )}
                                                            >
                                                                <Edit className="w-4 h-4 mr-2" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-destructive focus:text-destructive"
                                                            onClick={() =>
                                                                handleDeleteTeacher(
                                                                    teacher
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="text-center py-12"
                                    >
                                        <div className="text-muted-foreground">
                                            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                                            <p className="text-lg font-medium mb-2">
                                                No teachers found
                                            </p>
                                            <p className="text-sm mb-4 max-w-sm mx-auto">
                                                {filters.search ||
                                                filters.employment_type ||
                                                filters.status
                                                    ? "Try adjusting your search filters"
                                                    : "Get started by adding your first teacher"}
                                            </p>
                                            {!(
                                                filters.search ||
                                                filters.employment_type ||
                                                filters.status
                                            ) && (
                                                <Button asChild>
                                                    <Link
                                                        href={route(
                                                            "school-admin.teachers.create"
                                                        )}
                                                    >
                                                        <Plus className="w-4 h-4 mr-2" />
                                                        Add Teacher
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    {teachers?.links && (
                        <div className="p-4 border-t">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="text-sm text-muted-foreground text-center sm:text-left">
                                    Showing {teachers.from} to {teachers.to} of{" "}
                                    {teachers.total} results
                                </div>
                                <div className="flex flex-wrap gap-1 justify-center">
                                    {teachers.links.map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={
                                                link.active
                                                    ? "default"
                                                    : "outline"
                                            }
                                            size="sm"
                                            asChild
                                            disabled={!link.url}
                                            className="min-w-[40px] px-2"
                                        >
                                            <Link
                                                href={link.url || "#"}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </SchoolAdminLayout>
    );
}