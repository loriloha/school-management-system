import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, router } from "@inertiajs/react";
import { useState } from "react";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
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
import { Badge } from "@/Components/UI/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/Components/UI/dropdown-menu";
import { Card, CardContent } from "@/Components/UI/card";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import {
    Search,
    Plus,
    Edit,
    Trash2,
    MoreVertical,
    CheckSquare,
    Square,
    Building2,
    Users,
    GraduationCap,
    UserCheck,
    RotateCcw,
} from "lucide-react";

export default function SchoolIndex({
    schools,
    filters,
    schoolTypes,
    schoolLevels,
}) {
    const [selectedSchools, setSelectedSchools] = useState([]);
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    // Provide default values if props are undefined
    const safeSchoolTypes = schoolTypes || {
        public: "Public",
        private: "Private",
        international: "International",
    };

    const safeSchoolLevels = schoolLevels || {
        primary: "Primary",
        secondary: "Secondary",
        both: "Primary & Secondary",
    };

    const safeFilters = filters || {};

    // Handle filter changes immediately
    const handleFilterChange = (key, value) => {
        router.get(route("admin.schools.index"), {
            ...safeFilters,
            [key]: value === "all" ? "" : value,
        });
    };

    // Handle search with debouncing (optional)
    const handleSearch = (search) => {
        router.get(route("admin.schools.index"), {
            ...safeFilters,
            search,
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

    const toggleAllSchools = () => {
        if (selectedSchools.length === schools.data.length) {
            setSelectedSchools([]);
        } else {
            setSelectedSchools(schools.data.map((school) => school.id));
        }
    };

    const toggleSchoolSelection = (schoolId) => {
        setSelectedSchools((prev) =>
            prev.includes(schoolId)
                ? prev.filter((id) => id !== schoolId)
                : [...prev, schoolId]
        );
    };

    const handleBulkAction = (action) => {
        if (selectedSchools.length === 0) return;

        const actionConfigs = {
            activate: {
                title: "Activate Schools",
                message: `Are you sure you want to activate ${selectedSchools.length} school(s)? This will make these schools accessible to users.`,
                variant: "success",
                confirmText: "Activate Schools",
                onConfirm: () => {
                    setDialogState((prev) => ({ ...prev, isLoading: true }));
                    router.post(
                        route("admin.schools.bulk-activate"),
                        {
                            school_ids: selectedSchools,
                        },
                        {
                            onSuccess: () => {
                                setSelectedSchools([]);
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
                        }
                    );
                },
            },
            deactivate: {
                title: "Deactivate Schools",
                message: `Are you sure you want to deactivate ${selectedSchools.length} school(s)? This will make these schools inaccessible to users.`,
                variant: "warning",
                confirmText: "Deactivate Schools",
                onConfirm: () => {
                    setDialogState((prev) => ({ ...prev, isLoading: true }));
                    router.post(
                        route("admin.schools.bulk-deactivate"),
                        {
                            school_ids: selectedSchools,
                        },
                        {
                            onSuccess: () => {
                                setSelectedSchools([]);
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
                        }
                    );
                },
            },
        };

        const config = actionConfigs[action];
        if (config) {
            showConfirmation(config);
        }
    };

    const handleDeleteSchool = (school) => {
        showConfirmation({
            title: "Delete School",
            message: `Are you sure you want to delete "${school.name}"? This action cannot be undone and all associated data will be permanently removed.`,
            variant: "destructive",
            confirmText: "Delete School",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(route("admin.schools.destroy", school.id), {
                    onFinish: () => {
                        setDialogState((prev) => ({
                            ...prev,
                            isLoading: false,
                        }));
                    },
                });
            },
        });
    };

    const getTypeBadgeVariant = (type) => {
        const variants = {
            public: "default",
            private: "secondary",
            international: "outline",
        };
        return variants[type] || "outline";
    };

    const getLevelBadgeVariant = (level) => {
        const variants = {
            primary: "default",
            secondary: "secondary",
            both: "outline",
        };
        return variants[level] || "outline";
    };

    // Simple checkbox component
    const SimpleCheckbox = ({ checked, onChange, ariaLabel }) => (
        <input
            type="checkbox"
            checked={checked}
            onChange={onChange}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            aria-label={ariaLabel}
        />
    );

    return (
        <AdminLayout
            header={
                <div className="flex flex-col">
                    <h2 className="font-semibold text-xl text-foreground leading-tight">
                        School Management
                    </h2>
                </div>
            }
        >
            <Head title="Schools" />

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

            {/* Add School Button */}
            <div className="flex justify-end mb-6">
                <Link href={route("admin.schools.create")}>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add School
                    </Button>
                </Link>
            </div>

            {/* Bulk Actions Bar */}
            {selectedSchools.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Badge variant="default" className="bg-blue-600">
                                {selectedSchools.length} selected
                            </Badge>
                            <span className="text-sm text-blue-800">
                                {selectedSchools.length} school(s) selected for
                                bulk action
                            </span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm">
                                        <Building2 className="w-4 h-4 mr-2" />
                                        Bulk Actions
                                        <MoreVertical className="w-4 h-4 ml-2" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                        onClick={() =>
                                            handleBulkAction("activate")
                                        }
                                    >
                                        <CheckSquare className="w-4 h-4 mr-2" />
                                        Activate Schools
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() =>
                                            handleBulkAction("deactivate")
                                        }
                                    >
                                        <Square className="w-4 h-4 mr-2" />
                                        Deactivate Schools
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedSchools([])}
                            >
                                Clear Selection
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters - Updated to match student index pattern */}
            <Card className="mb-6">
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <Input
                                placeholder="Search by name or code..."
                                defaultValue={safeFilters.search || ""}
                                className="pl-10"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        handleSearch(e.target.value);
                                    }
                                }}
                                onBlur={(e) => handleSearch(e.target.value)}
                            />
                        </div>

                        {/* Type Select */}
                        <Select
                            value={safeFilters.type || "all"}
                            onValueChange={(value) =>
                                handleFilterChange("type", value)
                            }
                        >
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                {Object.entries(safeSchoolTypes).map(
                                    ([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    )
                                )}
                            </SelectContent>
                        </Select>

                        {/* Status Select */}
                        <Select
                            value={safeFilters.status || "all"}
                            onValueChange={(value) =>
                                handleFilterChange("status", value)
                            }
                        >
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">
                                    Inactive
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Button
                            variant="outline"
                            onClick={() => {
                                router.get(route("admin.schools.index"));
                            }}
                        >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Reset
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Schools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {schools.data.map((school) => (
                    <Card
                        key={school.id}
                        className={`overflow-hidden ${
                            selectedSchools.includes(school.id)
                                ? "ring-2 ring-blue-500"
                                : ""
                        }`}
                    >
                        <CardContent className="p-0">
                            {/* School Header */}
                            <div className="p-6 border-b border-border">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center space-x-3">
                                        <SimpleCheckbox
                                            checked={selectedSchools.includes(
                                                school.id
                                            )}
                                            onChange={() =>
                                                toggleSchoolSelection(school.id)
                                            }
                                            ariaLabel={`Select ${school.name}`}
                                        />
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                                            {school.logo_path ? (
                                                <img
                                                    src={`/storage/${school.logo_path}`}
                                                    alt={school.name}
                                                    className="w-10 h-10 rounded object-cover"
                                                />
                                            ) : (
                                                <Building2 className="w-6 h-6 text-white" />
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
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
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                >
                                                    <MoreVertical className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={route(
                                                            "admin.schools.show",
                                                            school.id
                                                        )}
                                                    >
                                                        View Details
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={route(
                                                            "admin.schools.edit",
                                                            school.id
                                                        )}
                                                    >
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleDeleteSchool(
                                                            school
                                                        )
                                                    }
                                                    className="text-red-600 focus:text-red-600"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>

                                <h3 className="font-semibold text-lg mt-4 text-foreground">
                                    {school.name}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Code: {school.code}
                                </p>

                                <div className="flex items-center space-x-2 mt-2">
                                    <Badge
                                        variant={getTypeBadgeVariant(
                                            school.type
                                        )}
                                    >
                                        {safeSchoolTypes[school.type] ||
                                            school.type}
                                    </Badge>
                                    <Badge
                                        variant={getLevelBadgeVariant(
                                            school.level
                                        )}
                                    >
                                        {safeSchoolLevels[school.level] ||
                                            school.level}
                                    </Badge>
                                </div>
                            </div>

                            {/* School Stats */}
                            <div className="p-6">
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <Users className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                                        <p className="text-2xl font-bold text-foreground">
                                            {school.users_count || 0}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Total Users
                                        </p>
                                    </div>
                                    <div>
                                        <GraduationCap className="w-5 h-5 text-green-600 mx-auto mb-1" />
                                        <p className="text-2xl font-bold text-foreground">
                                            {school.students_count || 0}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Students
                                        </p>
                                    </div>
                                    <div>
                                        <UserCheck className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                                        <p className="text-2xl font-bold text-foreground">
                                            {school.teachers_count || 0}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Teachers
                                        </p>
                                    </div>
                                </div>

                                {/* Capacity Bar */}
                                <div className="mt-4">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-foreground">
                                            Capacity
                                        </span>
                                        <span className="text-foreground">
                                            {school.students_count || 0} /{" "}
                                            {school.max_students}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full ${
                                                (school.students_count || 0) /
                                                    school.max_students >
                                                0.9
                                                    ? "bg-red-600"
                                                    : (school.students_count ||
                                                          0) /
                                                          school.max_students >
                                                      0.7
                                                    ? "bg-yellow-600"
                                                    : "bg-green-600"
                                            }`}
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    ((school.students_count ||
                                                        0) /
                                                        school.max_students) *
                                                        100
                                                )}%`,
                                            }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Contact Info */}
                                <div className="mt-4 space-y-2 text-sm">
                                    <p className="flex items-center">
                                        <span className="text-muted-foreground w-20">
                                            Phone:
                                        </span>
                                        <span className="text-foreground">
                                            {school.phone}
                                        </span>
                                    </p>
                                    <p className="flex items-center">
                                        <span className="text-muted-foreground w-20">
                                            Email:
                                        </span>
                                        <span className="text-foreground truncate">
                                            {school.email}
                                        </span>
                                    </p>
                                    <p className="flex items-center">
                                        <span className="text-muted-foreground w-20">
                                            Principal:
                                        </span>
                                        <span className="text-foreground">
                                            {school.principal_name}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Empty State */}
            {schools.data.length === 0 && (
                <div className="text-center py-12">
                    <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                        No schools found
                    </h3>
                    <p className="text-muted-foreground mb-4">
                        {safeFilters.search ||
                        safeFilters.type ||
                        safeFilters.status
                            ? "Try adjusting your search filters"
                            : "Get started by creating your first school"}
                    </p>
                    {!(
                        safeFilters.search ||
                        safeFilters.type ||
                        safeFilters.status
                    ) && (
                        <Link href={route("admin.schools.create")}>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Add School
                            </Button>
                        </Link>
                    )}
                </div>
            )}

            {/* Pagination */}
            {schools.links.length > 3 && schools.data.length > 0 && (
                <div className="mt-6 p-4 border-t border-border">
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-muted-foreground">
                            Showing {schools.from} to {schools.to} of{" "}
                            {schools.total} results
                        </div>
                        <div className="flex space-x-2">
                            {schools.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || "#"}
                                    className={`px-3 py-1 rounded border text-sm ${
                                        link.active
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-background text-foreground border-border hover:bg-accent"
                                    } ${
                                        !link.url &&
                                        "opacity-50 cursor-not-allowed"
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
