
import { Head, Link, usePage, router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import SchoolAdminLayout from "@/Layouts/SchoolAdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Input } from "@/Components/UI/input";
import { Badge } from "@/Components/UI/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/UI/tabs";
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
    Building,
    BookOpen,
    Users,
    RotateCcw,
    GraduationCap,
    Library,
    UserCheck,
} from "lucide-react";

export default function AcademicsIndex({ classes, subjects, filters }) {
    const { auth } = usePage().props;
    
    // Get the current tab from localStorage or default to "classes"
    const getInitialTab = () => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('academicsActiveTab') || 'classes';
        }
        return 'classes';
    };
    
    const [activeTab, setActiveTab] = useState(getInitialTab);
    const [searchTerm, setSearchTerm] = useState(filters?.search || "");
    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    // Save to localStorage when tab changes
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('academicsActiveTab', activeTab);
        }
    }, [activeTab]);

    // Update search term when filters change
    useEffect(() => {
        setSearchTerm(filters?.search || "");
    }, [filters?.search]);

    const handleSearch = (search) => {
        const searchParams = {
            search: search || "",
            tab: activeTab, // Always include the current tab
        };

        router.get(route("school-admin.academics.index"), searchParams, {
            preserveState: true,
            replace: true,
        });
    };

    const handleReset = () => {
        setSearchTerm("");
        router.get(route("school-admin.academics.index"), { 
            tab: activeTab 
        }, {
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

    const handleDeleteClass = (classItem) => {
        showConfirmation({
            title: "Delete Class",
            message: `Are you sure you want to delete "${classItem.name}"? This will remove all associated subjects and student assignments.`,
            variant: "destructive",
            confirmText: "Delete Class",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route("school-admin.classes.destroy", classItem.id),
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
                    }
                );
            },
        });
    };

    const handleDeleteSubject = (subject) => {
        showConfirmation({
            title: "Delete Subject",
            message: `Are you sure you want to delete "${subject.name}"? This will remove the subject from all classes.`,
            variant: "destructive",
            confirmText: "Delete Subject",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));
                router.delete(
                    route("school-admin.subjects.destroy", subject.id),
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
                    }
                );
            },
        });
    };

    const getHomeroomTeacher = (classItem) => {
        if (classItem.teachers && Array.isArray(classItem.teachers)) {
            // First, look for homeroom teacher
            const homeroomTeacher = classItem.teachers.find(
                (teacher) => teacher.pivot?.role === "homeroom"
            );

            if (homeroomTeacher) {
                return `${homeroomTeacher.user.first_name} ${homeroomTeacher.user.last_name}`;
            }
        }

        return "No homeroom teacher";
    };

    const getTotalTeachersCount = (classItem) => {
        if (!classItem.teachers || !Array.isArray(classItem.teachers)) return 0;

        return classItem.teachers.length;
    };

    const getSubjectStats = (subject) => {
        const classCount =
            subject.classes_count || subject.classes?.length || 0;
        const teacherCount =
            subject.teachers_count || subject.teachers?.length || 0;
        return { classCount, teacherCount };
    };

    // Calculate total students count from all classes (not filtered)
    const getTotalStudentsCount = () => {
        if (!classes?.data) return 0;
        
        // Use the original classes data before any filtering
        return classes.data.reduce(
            (total, cls) => total + (cls.students_count || 0),
            0
        );
    };

    return (
        <SchoolAdminLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Academic Management
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Manage classes, subjects, and academic structure
                        </p>
                    </div>
                    <div className="flex space-x-2">
                        <Button asChild>
                            <Link href={route("school-admin.subjects.create")}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Subject
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={route("school-admin.classes.create")}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Class
                            </Link>
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title="Academic Management" />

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

            {/* Quick Stats - Always show total counts regardless of search/filter */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Classes
                                </p>
                                <p className="text-2xl font-bold">
                                    {classes?.total || 0}
                                </p>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-full">
                                <Building className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Total Subjects
                                </p>
                                <p className="text-2xl font-bold">
                                    {subjects?.total || 0}
                                </p>
                            </div>
                            <div className="p-3 bg-green-100 rounded-full">
                                <BookOpen className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    Active Students
                                </p>
                                <p className="text-2xl font-bold">
                                    {getTotalStudentsCount()}
                                </p>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-full">
                                <Users className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs for Classes and Subjects */}
            <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-6"
            >
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                        value="classes"
                        className="flex items-center gap-2"
                    >
                        <Building className="w-4 h-4" />
                        Classes ({classes?.total || 0})
                    </TabsTrigger>
                    <TabsTrigger
                        value="subjects"
                        className="flex items-center gap-2"
                    >
                        <BookOpen className="w-4 h-4" />
                        Subjects ({subjects?.total || 0})
                    </TabsTrigger>
                </TabsList>

                {/* Classes Tab */}
                <TabsContent value="classes" className="space-y-6">
                    {/* Filters */}
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                    <Input
                                        placeholder="Search classes by name, section, or academic year..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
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
                                    onClick={handleReset}
                                >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Reset
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Classes Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building className="w-5 h-5" />
                                Classes
                                {filters?.search && (
                                    <Badge variant="secondary" className="ml-2">
                                        Search: "{filters.search}"
                                    </Badge>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Class Name</TableHead>
                                        <TableHead>Section</TableHead>
                                        <TableHead>Academic Year</TableHead>
                                        <TableHead>Students</TableHead>
                                        <TableHead>Homeroom Teacher</TableHead>
                                        <TableHead>Total Teachers</TableHead>
                                        <TableHead>Subjects</TableHead>
                                        <TableHead>Capacity</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {classes?.data?.length > 0 ? (
                                        classes.data.map((classItem) => (
                                            <TableRow key={classItem.id}>
                                                <TableCell>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                            <GraduationCap className="h-5 w-5 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">
                                                                {classItem.name}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">
                                                                {
                                                                    classItem.academic_year
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {classItem.section || "N/A"}
                                                </TableCell>
                                                <TableCell>
                                                    {classItem.academic_year ||
                                                        "N/A"}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Users className="w-4 h-4 text-muted-foreground" />
                                                        <span>
                                                            {classItem.students_count ||
                                                                0}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center space-x-2">
                                                        <UserCheck className="w-4 h-4 text-muted-foreground" />
                                                        <span className="text-sm">
                                                            {getHomeroomTeacher(
                                                                classItem
                                                            )}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <Badge variant="secondary">
                                                        {getTotalTeachersCount(
                                                            classItem
                                                        )}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">
                                                        {classItem.subjects_count ||
                                                            0}{" "}
                                                        subjects
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <span className="font-medium">
                                                            {classItem.students_count ||
                                                                0}
                                                        </span>
                                                        <span className="text-muted-foreground">
                                                            /
                                                            {classItem.capacity}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end space-x-2">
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
                                                                            "school-admin.classes.show",
                                                                            classItem.id
                                                                        )}
                                                                    >
                                                                        <Eye className="w-4 h-4" />
                                                                        View
                                                                        Details
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    asChild
                                                                >
                                                                    <Link
                                                                        href={route(
                                                                            "school-admin.classes.edit",
                                                                            classItem.id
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
                                                                        handleDeleteClass(
                                                                            classItem
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={9}
                                                className="text-center py-8"
                                            >
                                                <div className="text-muted-foreground">
                                                    <Building className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                                                    <p className="text-lg font-medium mb-2">
                                                        No classes found
                                                    </p>
                                                    <p className="text-sm mb-4">
                                                        {filters?.search
                                                            ? `No classes found for "${filters.search}". Try adjusting your search.`
                                                            : "Get started by creating your first class"}
                                                    </p>
                                                    {!filters?.search && (
                                                        <Button asChild>
                                                            <Link
                                                                href={route(
                                                                    "school-admin.classes.create"
                                                                )}
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" />
                                                                Add Class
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
                            {classes?.links && classes.links.length > 3 && (
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {classes.from} to {classes.to}{" "}
                                        of {classes.total} classes
                                    </div>
                                    <div className="flex gap-1">
                                        {classes.links.map((link, index) => (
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
                </TabsContent>

                {/* Subjects Tab */}
                <TabsContent value="subjects" className="space-y-6">
                    {/* Filters */}
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                    <Input
                                        placeholder="Search subjects by name, code, or description..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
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
                                    onClick={handleReset}
                                >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Reset
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Subjects Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5" />
                                Subjects
                                {filters?.search && (
                                    <Badge variant="secondary" className="ml-2">
                                        Search: "{filters.search}"
                                    </Badge>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Subject</TableHead>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Classes</TableHead>
                                        <TableHead>Teachers</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {subjects?.data?.length > 0 ? (
                                        subjects.data.map((subject) => {
                                            const stats =
                                                getSubjectStats(subject);
                                            return (
                                                <TableRow key={subject.id}>
                                                    <TableCell>
                                                        <div className="flex items-center space-x-3">
                                                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                                                <Library className="h-5 w-5 text-green-600" />
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-foreground">
                                                                    {
                                                                        subject.name
                                                                    }
                                                                </p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {subject.code ||
                                                                        "No code"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-sm">
                                                        {subject.code || "N/A"}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {stats.classCount}{" "}
                                                            classes
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="secondary">
                                                            {stats.teacherCount}{" "}
                                                            teachers
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <p className="text-sm text-muted-foreground max-w-[200px] truncate">
                                                            {subject.description ||
                                                                "No description"}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex items-center justify-end space-x-2">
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
                                                                                "school-admin.subjects.show",
                                                                                subject.id
                                                                            )}
                                                                        >
                                                                            <Eye className="w-4 h-4" />
                                                                            View
                                                                            Details
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        asChild
                                                                    >
                                                                        <Link
                                                                            href={route(
                                                                                "school-admin.subjects.edit",
                                                                                subject.id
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
                                                                            handleDeleteSubject(
                                                                                subject
                                                                            )
                                                                        }
                                                                    >
                                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                                        Delete
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="text-center py-8"
                                            >
                                                <div className="text-muted-foreground">
                                                    <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                                                    <p className="text-lg font-medium mb-2">
                                                        No subjects found
                                                    </p>
                                                    <p className="text-sm mb-4">
                                                        {filters?.search
                                                            ? `No subjects found for "${filters.search}". Try adjusting your search.`
                                                            : "Get started by creating your first subject"}
                                                    </p>
                                                    {!filters?.search && (
                                                        <Button asChild>
                                                            <Link
                                                                href={route(
                                                                    "school-admin.subjects.create"
                                                                )}
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" />
                                                                Add Subject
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
                            {subjects?.links && subjects.links.length > 3 && (
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {subjects.from} to {subjects.to}{" "}
                                        of {subjects.total} subjects
                                    </div>
                                    <div className="flex gap-1">
                                        {subjects.links.map((link, index) => (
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
                </TabsContent>
            </Tabs>
        </SchoolAdminLayout>
    );
}
