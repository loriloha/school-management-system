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
} from "lucide-react";

export default function Index({
    students,
    filters,
    classes,
    gradeLevels,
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
            graduated: "outline",
            transferred: "destructive",
        };
        return variants[status] || "secondary";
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
        
        router.get(route("school-admin.students.index"), newFilters, {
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
        
        router.get(route("school-admin.students.index"), newFilters, {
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
        router.get(route("school-admin.students.index"), {}, {
            preserveState: true,
            replace: true,
        });
    };

    // Safe data processing functions for grade levels
    const getSafeGradeLevels = () => {
        if (!gradeLevels || !Array.isArray(gradeLevels)) return [];

        return gradeLevels
            .filter((grade) => grade != null && grade.toString().trim() !== "")
            .sort((a, b) => {
                const numA = parseInt(a);
                const numB = parseInt(b);

                if (!isNaN(numA) && !isNaN(numB)) {
                    return numA - numB;
                }

                return a.toString().localeCompare(b.toString());
            });
    };

    const getSafeStatusOptions = () => {
        if (!statusOptions || typeof statusOptions !== "object") return [];
        return Object.entries(statusOptions).filter(
            ([value, label]) =>
                value != null &&
                value.toString().trim() !== "" &&
                label != null &&
                label.toString().trim() !== ""
        );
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

    const handleDeleteStudent = (student) => {
        showConfirmation({
            title: "Delete Student",
            message: `Are you sure you want to delete "${
                student.user?.first_name || "N/A"
            } ${
                student.user?.last_name || ""
            }"? This action cannot be undone and all associated data will be permanently removed.`,
            variant: "destructive",
            confirmText: "Delete Student",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route("school-admin.students.destroy", student.id),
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

    const safeGradeLevels = getSafeGradeLevels();
    const safeStatusOptions = getSafeStatusOptions();

    return (
        <SchoolAdminLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Student Management
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage all students in your school
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route("school-admin.students.create")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Student
                        </Link>
                    </Button>
                </div>
            }
        >
            <Head title="Students" />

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
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 flex gap-2">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search students..."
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

                        {/* Grade Level Select */}
                        <Select
                            value={filters.grade_level || "all"}
                            onValueChange={(value) =>
                                handleFilterChange("grade_level", value)
                            }
                        >
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Grade Level" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Grades</SelectItem>
                                {safeGradeLevels.length > 0 ? (
                                    safeGradeLevels.map((gradeLevel) => (
                                        <SelectItem
                                            key={gradeLevel}
                                            value={gradeLevel.toString()}
                                        >
                                            Grade {gradeLevel}
                                        </SelectItem>
                                    ))
                                ) : (
                                    <SelectItem value="no-data" disabled>
                                        No classes available
                                    </SelectItem>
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
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                {safeStatusOptions.length > 0 ? (
                                    safeStatusOptions.map(([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))
                                ) : (
                                    <SelectItem value="no-data" disabled>
                                        No status options
                                    </SelectItem>
                                )}
                            </SelectContent>
                        </Select>

                        <Button
                            variant="outline"
                            onClick={handleReset}
                        >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Reset
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Students Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Students ({students?.total || 0})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Admission No.</TableHead>
                                <TableHead>Grade</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Guardian</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Enrollment Date</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {students?.data?.length > 0 ? (
                                students.data.map((student) => {
                                    const profileImageUrl = getProfileImageUrl(
                                        student.user
                                    );
                                    const guardianProfileImageUrl = student
                                        .guardians?.[0]?.user
                                        ? getProfileImageUrl(
                                              student.guardians[0].user
                                          )
                                        : null;

                                    return (
                                        <TableRow key={student.id}>
                                            <TableCell>
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                                                        {profileImageUrl ? (
                                                            <img
                                                                src={
                                                                    profileImageUrl
                                                                }
                                                                alt={`${student.user?.first_name} ${student.user?.last_name}`}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <User className="h-5 w-5 text-foreground" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-foreground">
                                                            {student.user
                                                                ?.first_name ||
                                                                "N/A"}{" "}
                                                            {student.user
                                                                ?.last_name ||
                                                                ""}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {student.user
                                                                ?.email ||
                                                                "No email"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">
                                                {student.admission_number ||
                                                    "N/A"}
                                            </TableCell>
                                            <TableCell>
                                                Grade{" "}
                                                {student.grade_level || "N/A"}
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    <p>
                                                        {student.user?.phone ||
                                                            "No phone"}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                        {student.emergency_contact ||
                                                            "No emergency contact"}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {student.guardians &&
                                                student.guardians.length > 0 ? (
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                                                            {guardianProfileImageUrl ? (
                                                                <img
                                                                    src={
                                                                        guardianProfileImageUrl
                                                                    }
                                                                    alt={`${student.guardians[0]?.user?.first_name} ${student.guardians[0]?.user?.last_name}`}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <User className="h-4 w-4 text-foreground" />
                                                            )}
                                                        </div>
                                                        <div className="text-sm">
                                                            <p className="font-medium">
                                                                {student
                                                                    .guardians[0]
                                                                    ?.user
                                                                    ?.first_name ||
                                                                    "N/A"}{" "}
                                                                {student
                                                                    .guardians[0]
                                                                    ?.user
                                                                    ?.last_name ||
                                                                    ""}
                                                            </p>
                                                            <p className="text-muted-foreground capitalize">
                                                                {student
                                                                    .guardians[0]
                                                                    ?.pivot
                                                                    ?.relationship_to_student ||
                                                                    "Unknown"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <Badge variant="outline">
                                                        No Guardian
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getStatusVariant(
                                                        student.status
                                                    )}
                                                >
                                                    {statusOptions?.[
                                                        student.status
                                                    ] ||
                                                        student.status ||
                                                        "Unknown"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {student.enrollment_date
                                                    ? new Date(
                                                          student.enrollment_date
                                                      ).toLocaleDateString()
                                                    : "N/A"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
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
                                                                    "school-admin.students.show",
                                                                    student.id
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
                                                                    "school-admin.students.edit",
                                                                    student.id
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
                                                                handleDeleteStudent(
                                                                    student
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
                                        colSpan={8}
                                        className="text-center py-8"
                                    >
                                        <div className="text-muted-foreground">
                                            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                                            <p className="text-lg font-medium mb-2">
                                                No students found
                                            </p>
                                            <p className="text-sm mb-4">
                                                {filters.search ||
                                                filters.grade_level ||
                                                filters.status
                                                    ? "Try adjusting your search filters"
                                                    : "Get started by adding your first student"}
                                            </p>
                                            {!(
                                                filters.search ||
                                                filters.grade_level ||
                                                filters.status
                                            ) && (
                                                <Button asChild>
                                                    <Link
                                                        href={route(
                                                            "school-admin.students.create"
                                                        )}
                                                    >
                                                        <Plus className="w-4 h-4 mr-2" />
                                                        Add Student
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
                    {students?.links && (
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                                Showing {students.from} to {students.to} of{" "}
                                {students.total} results
                            </div>
                            <div className="flex gap-1">
                                {students.links.map((link, index) => (
                                    <Button
                                        key={index}
                                        variant={
                                            link.active ? "default" : "outline"
                                        }
                                        size="sm"
                                        asChild
                                        disabled={!link.url}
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
                    )}
                </CardContent>
            </Card>
        </SchoolAdminLayout>
    );
}