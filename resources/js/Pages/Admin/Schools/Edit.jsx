import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, useForm, router } from "@inertiajs/react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/Components/UI/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Input } from "@/Components/UI/input";
import { Label } from "@/Components/UI/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/UI/select";
import { Textarea } from "@/Components/UI/textarea";
import { Switch } from "@/Components/UI/switch";
import { Alert, AlertDescription } from "@/Components/UI/alert";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";
import { ArrowLeft, Save, Building2, Upload, X } from "lucide-react";

export default function SchoolEdit({ school, schoolTypes, schoolLevels }) {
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

    // Format date for input field
    const formatDateForInput = (dateString) => {
        if (!dateString) return "";
        try {
            const date = new Date(dateString);
            // Check if date is valid
            if (isNaN(date.getTime())) return "";
            return date.toISOString().split("T")[0];
        } catch (error) {
            console.error("Error formatting date:", error);
            return "";
        }
    };

    const { data, setData, put, processing, errors, reset } = useForm({
        // School Information
        name: school?.name || "",
        code: school?.code || "",
        address: school?.address || "",
        phone: school?.phone || "",
        email: school?.email || "",
        establishment_date: formatDateForInput(school?.establishment_date),
        type: school?.type || "private",
        level: school?.level || "both",
        max_students: school?.max_students || 1000,
        logo: null,
        website: school?.website || "",
        description: school?.description || "",
        is_active: school?.is_active ?? true,
    });

    const [logoPreview, setLogoPreview] = useState(
        school?.logo_path ? `/storage/${school.logo_path}` : null
    );
    const fileInputRef = useRef(null);

    // Delete confirmation dialog state
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        isLoading: false,
    });

    // Update form data when school prop changes
    useEffect(() => {
        if (school) {
            const formData = {
                name: school.name || "",
                code: school.code || "",
                address: school.address || "",
                phone: school.phone || "",
                email: school.email || "",
                establishment_date: formatDateForInput(
                    school.establishment_date
                ),
                type: school.type || "private",
                level: school.level || "both",
                max_students: school.max_students || 1000,
                logo: null,
                website: school.website || "",
                description: school.description || "",
                is_active: school.is_active ?? true,
            };
            reset(formData);
            setLogoPreview(
                school.logo_path ? `/storage/${school.logo_path}` : null
            );
        }
    }, [school]);

    const submit = (e) => {
        e.preventDefault();

        // Create a clean data object without the logo if it's not changed
        const submitData = { ...data };

        // If logo is not a File (meaning no new file was selected), remove it from the data
        if (!(submitData.logo instanceof File)) {
            delete submitData.logo;
        }

        router.post(
            route("admin.schools.update", school.id),
            {
                _method: "put", // Laravel method spoofing
                ...data,
            },
            submitData,
            {
                forceFormData: true,
                preserveScroll: true,
            }
        );
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData("logo", file);
            const reader = new FileReader();
            reader.onload = (e) => setLogoPreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const removeLogo = () => {
        setData("logo", null);
        setLogoPreview(
            school?.logo_path ? `/storage/${school.logo_path}` : null
        );
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleChooseFileClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // Handle number input changes
    const handleNumberChange = (field, value) => {
        const numValue = parseInt(value) || 0;
        setData(field, numValue > 0 ? numValue : 1);
    };

    // Handle delete confirmation
    const handleDeleteClick = () => {
        setDeleteDialog({
            open: true,
            isLoading: false,
        });
    };

    const handleDeleteConfirm = () => {
        setDeleteDialog((prev) => ({ ...prev, isLoading: true }));

        router.delete(route("admin.schools.destroy", school.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteDialog({ open: false, isLoading: false });
                // The redirect will happen automatically via Inertia
            },
            onError: () => {
                setDeleteDialog((prev) => ({ ...prev, isLoading: false }));
            },
        });
    };

    // Debug: Log current data
    useEffect(() => {
        console.log("Current form data:", data);
    }, [data]);

    return (
        <AdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href={route("admin.schools.index")}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Schools
                            </Button>
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Edit School: {school?.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Update school information and settings
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`Edit ${school?.name}`} />

            {/* Delete Confirmation Dialog */}
            <ConfirmationDialog
                open={deleteDialog.open}
                onOpenChange={(open) =>
                    setDeleteDialog((prev) => ({ ...prev, open }))
                }
                title="Delete School"
                message={
                    <div className="space-y-2">
                        <p>
                            Are you sure you want to delete{" "}
                            <strong>"{school?.name}"</strong>?
                        </p>
                        <p className="text-sm text-muted-foreground">
                            This action cannot be undone and will permanently
                            delete:
                        </p>
                        <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                            <li>All school information and settings</li>
                            <li>User accounts associated with this school</li>
                            <li>Student and teacher records</li>
                            <li>All other related data</li>
                        </ul>
                        <p className="text-sm font-medium text-destructive mt-2">
                            This is a destructive operation and cannot be
                            reversed!
                        </p>
                    </div>
                }
                variant="destructive"
                confirmText="Delete School"
                cancelText="Cancel"
                onConfirm={handleDeleteConfirm}
                isLoading={deleteDialog.isLoading}
            />

            <div className="max-w-4xl mx-auto">
                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Form */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* School Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Building2 className="w-5 h-5 mr-2" />
                                        School Information
                                    </CardTitle>
                                    <CardDescription>
                                        Update the basic details of the school
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">
                                                School Name *
                                            </Label>
                                            <Input
                                                id="name"
                                                value={data.name || ""}
                                                onChange={(e) =>
                                                    setData(
                                                        "name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter school name"
                                                className={
                                                    errors.name
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                                required
                                            />
                                            {errors.name && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="code">
                                                School Code *
                                            </Label>
                                            <Input
                                                id="code"
                                                value={data.code || ""}
                                                onChange={(e) =>
                                                    setData(
                                                        "code",
                                                        e.target.value.toUpperCase()
                                                    )
                                                }
                                                placeholder="SCH001"
                                                className={
                                                    errors.code
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                                required
                                            />
                                            {errors.code && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.code}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="address">
                                            Address *
                                        </Label>
                                        <Textarea
                                            id="address"
                                            value={data.address || ""}
                                            onChange={(e) =>
                                                setData(
                                                    "address",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter complete address"
                                            rows={3}
                                            className={
                                                errors.address
                                                    ? "border-red-500"
                                                    : ""
                                            }
                                            required
                                        />
                                        {errors.address && (
                                            <p className="text-red-500 text-sm">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">
                                                Phone Number *
                                            </Label>
                                            <Input
                                                id="phone"
                                                value={data.phone || ""}
                                                onChange={(e) =>
                                                    setData(
                                                        "phone",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="+251 XXX XXX XXX"
                                                className={
                                                    errors.phone
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                                required
                                            />
                                            {errors.phone && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="email">
                                                Email Address *
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email || ""}
                                                onChange={(e) =>
                                                    setData(
                                                        "email",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="school@example.com"
                                                className={
                                                    errors.email
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                                required
                                            />
                                            {errors.email && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* School Details */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>School Details</CardTitle>
                                    <CardDescription>
                                        Additional information about the school
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="establishment_date">
                                                Establishment Date *
                                            </Label>
                                            <Input
                                                id="establishment_date"
                                                type="date"
                                                value={
                                                    data.establishment_date ||
                                                    ""
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "establishment_date",
                                                        e.target.value
                                                    )
                                                }
                                                className={
                                                    errors.establishment_date
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                                required
                                            />
                                            {errors.establishment_date && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.establishment_date}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="type">
                                                School Type *
                                            </Label>
                                            <Select
                                                value={data.type || "private"}
                                                onValueChange={(value) =>
                                                    setData("type", value)
                                                }
                                            >
                                                <SelectTrigger
                                                    className={
                                                        errors.type
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(
                                                        safeSchoolTypes
                                                    ).map(([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.type && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.type}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="level">
                                                Education Level *
                                            </Label>
                                            <Select
                                                value={data.level || "both"}
                                                onValueChange={(value) =>
                                                    setData("level", value)
                                                }
                                            >
                                                <SelectTrigger
                                                    className={
                                                        errors.level
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(
                                                        safeSchoolLevels
                                                    ).map(([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.level && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.level}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="max_students">
                                            Maximum Students *
                                        </Label>
                                        <Input
                                            id="max_students"
                                            type="number"
                                            value={data.max_students || 1000}
                                            onChange={(e) =>
                                                handleNumberChange(
                                                    "max_students",
                                                    e.target.value
                                                )
                                            }
                                            min="1"
                                            className={
                                                errors.max_students
                                                    ? "border-red-500"
                                                    : ""
                                            }
                                            required
                                        />
                                        {errors.max_students && (
                                            <p className="text-red-500 text-sm">
                                                {errors.max_students}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="website">Website</Label>
                                        <Input
                                            id="website"
                                            type="url"
                                            value={data.website || ""}
                                            onChange={(e) =>
                                                setData(
                                                    "website",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="https://example.com"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">
                                            Description
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={data.description || ""}
                                            onChange={(e) =>
                                                setData(
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Brief description about the school..."
                                            rows={4}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Logo Upload */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">
                                        School Logo
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {logoPreview ? (
                                        <div className="space-y-2">
                                            <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <img
                                                    src={logoPreview}
                                                    alt="Logo preview"
                                                    className="max-h-28 max-w-full object-contain"
                                                />
                                            </div>
                                            <div className="flex space-x-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={
                                                        handleChooseFileClick
                                                    }
                                                    className="flex-1"
                                                >
                                                    <Upload className="w-4 h-4 mr-2" />
                                                    Change
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={removeLogo}
                                                    className="flex-1"
                                                >
                                                    <X className="w-4 h-4 mr-2" />
                                                    Remove
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                            <p className="text-sm text-gray-600 mb-2">
                                                Upload School Logo
                                            </p>

                                            <Input
                                                id="logo"
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={handleLogoChange}
                                                ref={fileInputRef}
                                            />

                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleChooseFileClick}
                                            >
                                                Choose File
                                            </Button>

                                            <p className="text-xs text-gray-500 mt-2">
                                                PNG, JPG up to 2MB
                                            </p>
                                        </div>
                                    )}
                                    {errors.logo && (
                                        <p className="text-red-500 text-sm">
                                            {errors.logo}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Status & Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">
                                        Status & Actions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="is_active"
                                            className="text-sm"
                                        >
                                            School Active
                                        </Label>
                                        <Switch
                                            id="is_active"
                                            checked={data.is_active}
                                            onCheckedChange={(checked) =>
                                                setData("is_active", checked)
                                            }
                                        />
                                    </div>

                                    <Alert>
                                        <AlertDescription className="text-sm">
                                            Active schools can be assigned to
                                            users and will appear in school
                                            lists.
                                        </AlertDescription>
                                    </Alert>

                                    {/* School Stats */}
                                    {school && (
                                        <div className="space-y-3 pt-4 border-t">
                                            <h4 className="text-sm font-medium">
                                                Current Statistics
                                            </h4>
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <div>
                                                    <span className="text-muted-foreground">
                                                        Total Users:
                                                    </span>
                                                    <span className="font-medium ml-1">
                                                        {school.users_count ||
                                                            0}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-muted-foreground">
                                                        Students:
                                                    </span>
                                                    <span className="font-medium ml-1">
                                                        {school.students_count ||
                                                            0}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-muted-foreground">
                                                        Teachers:
                                                    </span>
                                                    <span className="font-medium ml-1">
                                                        {school.teachers_count ||
                                                            0}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-muted-foreground">
                                                        Capacity:
                                                    </span>
                                                    <span className="font-medium ml-1">
                                                        {Math.round(
                                                            ((school.students_count ||
                                                                0) /
                                                                school.max_students) *
                                                                100
                                                        )}
                                                        %
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="space-y-2 pt-4">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full"
                                        >
                                            {processing ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                                    Updating...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4 mr-2" />
                                                    Update School
                                                </>
                                            )}
                                        </Button>

                                        <div className="grid grid-cols-2 gap-2">
                                            <Link
                                                href={route(
                                                    "admin.schools.index"
                                                )}
                                                className="block"
                                            >
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="w-full"
                                                >
                                                    Cancel
                                                </Button>
                                            </Link>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => reset()}
                                                disabled={processing}
                                            >
                                                Reset
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Danger Zone */}
                            <Card className="border-red-200">
                                <CardHeader>
                                    <CardTitle className="text-sm text-red-600">
                                        Danger Zone
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Alert variant="destructive">
                                        <AlertDescription className="text-sm">
                                            Deleting a school will permanently
                                            remove all associated data. This
                                            action cannot be undone.
                                        </AlertDescription>
                                    </Alert>

                                    <Button
                                        variant="destructive"
                                        className="w-full"
                                        onClick={handleDeleteClick}
                                        disabled={processing}
                                    >
                                        <X className="w-4 h-4 mr-2" />
                                        Delete School
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
