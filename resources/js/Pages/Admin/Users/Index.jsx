import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, useForm, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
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
    Edit,
    Trash2,
    MoreVertical,
    CheckSquare,
    Square,
    RefreshCw,
    Users,
    Key,
    UserPlus,
    RotateCcw,
} from "lucide-react";

export default function UserIndex({ users, filters }) {
    console.log("UserIndex props:", { users, filters });

    try {
        // Safe data access
        const safeFilters = filters || {};
        const safeUsers = users?.data || [];

        const [selectedUsers, setSelectedUsers] = useState([]);
        const { delete: destroy } = useForm();

        // Dialog states
        const [dialogState, setDialogState] = useState({
            open: false,
            title: "",
            message: "",
            variant: "default",
            action: null,
            actionType: "", // 'bulk' or 'single'
            userIds: [],
            userName: "",
            isLoading: false,
        });

        // Handle filter changes immediately
        const handleFilterChange = (key, value) => {
            router.get(route("admin.users.index"), {
                ...safeFilters,
                [key]: value === "all" ? "" : value,
            });
        };

        // Handle search with debouncing (optional)
        const handleSearch = (search) => {
            router.get(route("admin.users.index"), {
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
                action: config.action,
                actionType: config.actionType,
                userIds: config.userIds || [],
                userName: config.userName || "",
                isLoading: false,
            });
        };

        const toggleAllUsers = () => {
            if (selectedUsers.length === safeUsers.length) {
                setSelectedUsers([]);
            } else {
                setSelectedUsers(
                    safeUsers.map((user) => user?.id).filter(Boolean)
                );
            }
        };

        const toggleUserSelection = (userId) => {
            if (!userId) return;
            setSelectedUsers((prev) =>
                prev.includes(userId)
                    ? prev.filter((id) => id !== userId)
                    : [...prev, userId]
            );
        };

        const handleBulkPasswordReset = (userIds) => {
            router.post(
                route("admin.users.bulk-password-reset"),
                {
                    user_ids: userIds,
                    send_email: true,
                },
                {
                    onSuccess: () => {
                        setSelectedUsers([]);
                    },
                }
            );
        };

        const handleSinglePasswordReset = (userId) => {
            router.post(
                route("admin.users.password-reset", userId),
                {
                    send_email: true,
                },
                {
                    onSuccess: () => {
                        // Success handled by flash message
                    },
                }
            );
        };

        const handleBulkActivate = () => {
            setDialogState((prev) => ({ ...prev, isLoading: true }));
            router.post(
                route("admin.users.bulk-activate"),
                {
                    user_ids: selectedUsers,
                },
                {
                    onSuccess: () => {
                        setSelectedUsers([]);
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
        };

        const handleBulkDeactivate = () => {
            setDialogState((prev) => ({ ...prev, isLoading: true }));
            router.post(
                route("admin.users.bulk-deactivate"),
                {
                    user_ids: selectedUsers,
                },
                {
                    onSuccess: () => {
                        setSelectedUsers([]);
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
        };

        const handleBulkDelete = () => {
            setDialogState((prev) => ({ ...prev, isLoading: true }));
            router.post(
                route("admin.users.bulk-delete"),
                {
                    user_ids: selectedUsers,
                },
                {
                    onSuccess: () => {
                        setSelectedUsers([]);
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
        };

        const handleSingleDelete = (userId) => {
            setDialogState((prev) => ({ ...prev, isLoading: true }));
            router.delete(route("admin.users.destroy", userId), {
                onSuccess: () => {
                    setDialogState((prev) => ({
                        ...prev,
                        open: false,
                        isLoading: false,
                    }));
                },
                onError: () => {
                    setDialogState((prev) => ({ ...prev, isLoading: false }));
                },
            });
        };

        const handleBulkAction = (action) => {
            if (selectedUsers.length === 0) return;

            const actionConfigs = {
                activate: {
                    title: "Activate School Admins",
                    message: `Are you sure you want to activate ${selectedUsers.length} school admin(s)? This will allow them to log in and access the system.`,
                    variant: "success",
                    action: handleBulkActivate,
                    actionType: "bulk",
                },
                deactivate: {
                    title: "Deactivate School Admins",
                    message: `Are you sure you want to deactivate ${selectedUsers.length} school admin(s)? This will prevent them from logging in to the system.`,
                    variant: "warning",
                    action: handleBulkDeactivate,
                    actionType: "bulk",
                },
                delete: {
                    title: "Delete School Admins",
                    message: (
                        <div className="space-y-2">
                            <p>
                                Are you sure you want to permanently delete{" "}
                                {selectedUsers.length} school admin(s)?
                            </p>
                            <p className="text-sm text-muted-foreground">
                                This action cannot be undone and will
                                permanently remove:
                            </p>
                            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                                <li>All user account information</li>
                                <li>Admin permissions and access rights</li>
                                <li>Activity history and logs</li>
                                <li>All associated data</li>
                            </ul>
                            <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                                <p className="text-sm font-medium text-red-800 text-center">
                                    ⚠️ This action cannot be reversed!
                                </p>
                            </div>
                        </div>
                    ),
                    variant: "destructive",
                    action: handleBulkDelete,
                    actionType: "bulk",
                },
                "reset-password": {
                    title: "Reset Passwords",
                    message: `Are you sure you want to reset passwords for ${selectedUsers.length} school admin(s)? They will receive new temporary passwords via email and will need to set new passwords on next login.`,
                    variant: "warning",
                    action: () => handleBulkPasswordReset(selectedUsers),
                    actionType: "bulk",
                },
            };

            const config = actionConfigs[action];
            if (config) {
                showConfirmation(config);
            }
        };

        const handleSingleAction = (action, user) => {
            const actionConfigs = {
                "reset-password": {
                    title: "Reset Password",
                    message: `Are you sure you want to reset the password for "${getUserDisplayName(
                        user
                    )}"? They will receive a new temporary password via email and will need to set a new password on next login.`,
                    variant: "warning",
                    action: () => handleSinglePasswordReset(user.id),
                    actionType: "single",
                },
                delete: {
                    title: "Delete School Admin",
                    message: (
                        <div className="space-y-2">
                            <p>
                                Are you sure you want to delete{" "}
                                <strong>"{getUserDisplayName(user)}"</strong>?
                            </p>
                            <p className="text-sm text-muted-foreground">
                                This action cannot be undone and will
                                permanently delete:
                            </p>
                            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                                <li>All user account information</li>
                                <li>Admin permissions and access rights</li>
                                <li>Activity history and logs</li>
                                <li>All associated data</li>
                            </ul>
                            <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                                <p className="text-sm font-medium text-red-800 text-center">
                                    ⚠️ This admin will lose access immediately
                                    and cannot be reversed!
                                </p>
                            </div>
                        </div>
                    ),
                    variant: "destructive",
                    action: () => handleSingleDelete(user.id),
                    actionType: "single",
                },
            };

            const config = actionConfigs[action];
            if (config) {
                showConfirmation({
                    ...config,
                    userIds: [user.id],
                    userName: getUserDisplayName(user),
                });
            }
        };

        // Safe user data access
        const getUserDisplayName = (user) => {
            if (!user) return "Unknown User";
            return (
                `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
                "Unnamed User"
            );
        };

        const getUserEmail = (user) => {
            return user?.email || "No email";
        };

        const getUserSchool = (user) => {
            return user?.school?.name || "-";
        };

        const getUserStatus = (user) => {
            return user?.is_active ? "Active" : "Inactive";
        };

        const getUserCreatedAt = (user) => {
            if (!user?.created_at) return "Unknown";
            try {
                return new Date(user.created_at).toLocaleDateString();
            } catch {
                return "Invalid Date";
            }
        };

        // Safe pagination data
        const paginationData = {
            from: users?.from || 0,
            to: users?.to || 0,
            total: users?.total || 0,
            links: Array.isArray(users?.links) ? users.links : [],
        };

        return (
            <AdminLayout
                header={
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            School Admin Management
                        </h2>
                    </div>
                }
            >
                <Head title="School Admins" />

                {/* Confirmation Dialog */}
                <ConfirmationDialog
                    open={dialogState.open}
                    onOpenChange={(open) =>
                        setDialogState((prev) => ({ ...prev, open }))
                    }
                    title={dialogState.title}
                    message={dialogState.message}
                    variant={dialogState.variant}
                    confirmText={
                        dialogState.actionType === "delete"
                            ? "Delete"
                            : dialogState.actionType === "reset-password"
                            ? "Reset Password"
                            : dialogState.title.includes("Activate")
                            ? "Activate"
                            : dialogState.title.includes("Deactivate")
                            ? "Deactivate"
                            : "Confirm"
                    }
                    cancelText="Cancel"
                    onConfirm={dialogState.action}
                    isLoading={dialogState.isLoading}
                />

                {/* Assign New Admin Button */}
                <div className="flex justify-end mb-6">
                    <Link href={route("admin.users.create")}>
                        <Button className="w-full sm:w-auto">
                            <UserPlus className="w-4 h-4 mr-2" />
                            Assign New Admin
                        </Button>
                    </Link>
                </div>

                {/* Bulk Actions Bar */}
                {selectedUsers.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Badge
                                    variant="default"
                                    className="bg-blue-600"
                                >
                                    {selectedUsers.length} selected
                                </Badge>
                                <span className="text-sm text-blue-800">
                                    {selectedUsers.length} school admin(s)
                                    selected for bulk action
                                </span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm">
                                            <Users className="w-4 h-4 mr-2" />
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
                                            Activate School Admins
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleBulkAction("deactivate")
                                            }
                                        >
                                            <Square className="w-4 h-4 mr-2" />
                                            Deactivate School Admins
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleBulkAction(
                                                    "reset-password"
                                                )
                                            }
                                        >
                                            <RefreshCw className="w-4 h-4 mr-2" />
                                            Reset Passwords
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleBulkAction("delete")
                                            }
                                            className="text-red-600 focus:text-red-600"
                                        >
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            Delete School Admins
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedUsers([])}
                                >
                                    Clear Selection
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters - Updated to match school index pattern */}
                <Card className="mb-6">
                    <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search by name or email..."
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

                            <Button
                                variant="outline"
                                onClick={() => {
                                    router.get(route("admin.users.index"));
                                }}
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reset
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <div className="bg-card rounded-lg border border-border shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">
                                    <input
                                        type="checkbox"
                                        checked={
                                            selectedUsers.length ===
                                                safeUsers.length &&
                                            safeUsers.length > 0
                                        }
                                        onChange={toggleAllUsers}
                                        className="w-4 h-4 rounded border-border"
                                        aria-label="Select all school admins"
                                    />
                                </TableHead>
                                <TableHead className="text-foreground">
                                    School Admin
                                </TableHead>
                                <TableHead className="text-foreground">
                                    School
                                </TableHead>
                                <TableHead className="text-foreground">
                                    Status
                                </TableHead>
                                <TableHead className="text-foreground">
                                    Created
                                </TableHead>
                                <TableHead className="text-right text-foreground">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {safeUsers.map((user, index) => (
                                <TableRow
                                    key={user?.id || `user-${index}`}
                                    className={
                                        selectedUsers.includes(user?.id)
                                            ? "bg-blue-50"
                                            : ""
                                    }
                                >
                                    <TableCell>
                                        <input
                                            type="checkbox"
                                            checked={selectedUsers.includes(
                                                user?.id
                                            )}
                                            onChange={() =>
                                                toggleUserSelection(user?.id)
                                            }
                                            className="w-4 h-4 rounded border-border"
                                            aria-label={`Select ${getUserDisplayName(
                                                user
                                            )}`}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {getUserDisplayName(user)}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {getUserEmail(user)}
                                            </p>
                                            <div className="flex items-center mt-1">
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs"
                                                >
                                                    School Admin
                                                </Badge>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-foreground">
                                        {getUserSchool(user)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                user?.is_active
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {getUserStatus(user)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-foreground">
                                        {getUserCreatedAt(user)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end space-x-2">
                                            {user?.id && (
                                                <>
                                                    <Link
                                                        href={route(
                                                            "admin.users.edit",
                                                            user.id
                                                        )}
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleSingleAction(
                                                                "reset-password",
                                                                user
                                                            )
                                                        }
                                                        title="Reset Password"
                                                    >
                                                        <Key className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/20"
                                                        onClick={() =>
                                                            handleSingleAction(
                                                                "delete",
                                                                user
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {/* Empty State */}
                    {safeUsers.length === 0 && (
                        <div className="text-center py-12">
                            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No school admins found
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                {safeFilters.search
                                    ? "Try adjusting your search filters"
                                    : "Get started by assigning your first school admin"}
                            </p>
                            {!safeFilters.search && (
                                <Link href={route("admin.users.create")}>
                                    <Button>
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        Assign New Admin
                                    </Button>
                                </Link>
                            )}
                        </div>
                    )}

                    {/* Pagination */}
                    {paginationData.links.length > 3 &&
                        safeUsers.length > 0 && (
                            <div className="p-4 border-t border-border">
                                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {paginationData.from} to{" "}
                                        {paginationData.to} of{" "}
                                        {paginationData.total} results
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {paginationData.links.map(
                                            (link, index) => (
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
                                                        __html:
                                                            link.label ||
                                                            `Page ${index}`,
                                                    }}
                                                />
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                </div>
            </AdminLayout>
        );
    } catch (error) {
        console.error("Error in UserIndex component:", error);
        return (
            <AdminLayout>
                <div className="p-6">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <h2 className="text-lg font-semibold text-red-800 mb-2">
                            Error in UserIndex Component
                        </h2>
                        <p className="text-red-700 mb-2">{error.toString()}</p>
                        <p className="text-red-700 mb-4">
                            Stack: {error.stack}
                        </p>
                        <Button
                            onClick={() => window.location.reload()}
                            variant="outline"
                        >
                            Reload Page
                        </Button>
                    </div>
                </div>
            </AdminLayout>
        );
    }
}
