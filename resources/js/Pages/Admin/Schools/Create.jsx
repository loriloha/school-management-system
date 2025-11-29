import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { useState, useRef } from "react";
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
import { ArrowLeft, Save, Building2, Upload, X, UserPlus } from "lucide-react";

export default function SchoolCreate({ schoolTypes, schoolLevels }) {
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

    const { data, setData, post, processing, errors, reset } = useForm({
        // School Information
        name: "",
        code: "",
        address: "",
        phone: "",
        email: "",
        establishment_date: "",
        type: "private",
        level: "both",
        max_students: 1000,
        logo: null,
        website: "",
        description: "",
        is_active: true,

        // School Admin Information
        admin_first_name: "",
        admin_last_name: "",
        admin_email: "",
        admin_password: "",
        admin_password_confirmation: "",
        admin_phone: "",
        admin_address: "",
        admin_gender: "male",
        create_admin: true, // Always true for this form
    });

    const [logoPreview, setLogoPreview] = useState(null);
    const fileInputRef = useRef(null);

    const submit = (e) => {
        e.preventDefault();
        post(route("admin.schools.store"), {
            forceFormData: true,
        });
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
        setLogoPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleChooseFileClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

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
                                Create New School & Admin
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Add a new school and create its administrator
                                account
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Create School & Admin" />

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
                                        Enter the basic details of the school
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
                                                value={data.name}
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
                                                value={data.code}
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
                                            value={data.address}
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
                                                value={data.phone}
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
                                                value={data.email}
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

                            {/* School Admin Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <UserPlus className="w-5 h-5 mr-2" />
                                        School Admin Account
                                    </CardTitle>
                                    <CardDescription>
                                        Create the administrator account for
                                        this school
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="admin_first_name">
                                                First Name *
                                            </Label>
                                            <Input
                                                id="admin_first_name"
                                                value={data.admin_first_name}
                                                onChange={(e) =>
                                                    setData(
                                                        "admin_first_name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="First name"
                                                className={
                                                    errors.admin_first_name
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            {errors.admin_first_name && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.admin_first_name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="admin_last_name">
                                                Last Name *
                                            </Label>
                                            <Input
                                                id="admin_last_name"
                                                value={data.admin_last_name}
                                                onChange={(e) =>
                                                    setData(
                                                        "admin_last_name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Last name"
                                                className={
                                                    errors.admin_last_name
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            {errors.admin_last_name && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.admin_last_name}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="admin_gender">
                                                Gender *
                                            </Label>
                                            <Select
                                                value={data.admin_gender}
                                                onValueChange={(value) =>
                                                    setData(
                                                        "admin_gender",
                                                        value
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    className={
                                                        errors.admin_gender
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                >
                                                    <SelectValue placeholder="Select gender" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="male">
                                                        Male
                                                    </SelectItem>
                                                    <SelectItem value="female">
                                                        Female
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.admin_gender && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.admin_gender}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="admin_email">
                                                Email *
                                            </Label>
                                            <Input
                                                id="admin_email"
                                                type="email"
                                                value={data.admin_email}
                                                onChange={(e) =>
                                                    setData(
                                                        "admin_email",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="admin@example.com"
                                                className={
                                                    errors.admin_email
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            {errors.admin_email && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.admin_email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="admin_password">
                                                Password *
                                            </Label>
                                            <Input
                                                id="admin_password"
                                                type="password"
                                                value={data.admin_password}
                                                onChange={(e) =>
                                                    setData(
                                                        "admin_password",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter password"
                                                className={
                                                    errors.admin_password
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            {errors.admin_password && (
                                                <p className="text-red-500 text-sm">
                                                    {errors.admin_password}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="admin_password_confirmation">
                                                Confirm Password *
                                            </Label>
                                            <Input
                                                id="admin_password_confirmation"
                                                type="password"
                                                value={
                                                    data.admin_password_confirmation
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "admin_password_confirmation",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Confirm password"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="admin_phone">
                                            Phone
                                        </Label>
                                        <Input
                                            id="admin_phone"
                                            value={data.admin_phone}
                                            onChange={(e) =>
                                                setData(
                                                    "admin_phone",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="+251 XXX XXX XXX"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="admin_address">
                                            Address
                                        </Label>
                                        <Textarea
                                            id="admin_address"
                                            value={data.admin_address}
                                            onChange={(e) =>
                                                setData(
                                                    "admin_address",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter admin's address"
                                            rows={2}
                                        />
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
                                                value={data.establishment_date}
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
                                                value={data.type}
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
                                                value={data.level}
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
                                            value={data.max_students}
                                            onChange={(e) =>
                                                setData(
                                                    "max_students",
                                                    parseInt(e.target.value)
                                                )
                                            }
                                            min="1"
                                            className={
                                                errors.max_students
                                                    ? "border-red-500"
                                                    : ""
                                            }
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
                                            value={data.website}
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
                                            value={data.description}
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
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={removeLogo}
                                                className="w-full"
                                            >
                                                <X className="w-4 h-4 mr-2" />
                                                Remove Logo
                                            </Button>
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

                                    <Alert className="bg-blue-50 border-blue-200">
                                        <AlertDescription className="text-sm">
                                            A School Admin account will be
                                            created automatically with access to
                                            manage this school.
                                        </AlertDescription>
                                    </Alert>

                                    <div className="space-y-2">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full"
                                        >
                                            {processing ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                                    Creating...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4 mr-2" />
                                                    Create School & Admin
                                                </>
                                            )}
                                        </Button>

                                        <Link
                                            href={route("admin.schools.index")}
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
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
