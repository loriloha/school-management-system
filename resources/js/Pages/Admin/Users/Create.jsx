import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, useForm } from "@inertiajs/react";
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
import { Alert, AlertDescription } from "@/Components/UI/alert";
import {
    ArrowLeft,
    Save,
    UserPlus,
    Building,
    User,
    AlertTriangle,
} from "lucide-react";
import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/Components/UI/dialog";

export default function UserCreate({ schools, currentAdmins = {}, genders }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        password_confirmation: "",
        school_id: "",
        phone: "",
        address: "",
        gender: "",
    });

    const [showConfirmation, setShowConfirmation] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState(null);

    const handleSchoolChange = (value) => {
        setData("school_id", value);
        const school = schools.find((s) => s.id.toString() === value);
        setSelectedSchool(school);
    };

    const getCurrentAdmin = (schoolId) => {
        if (!currentAdmins || !schoolId) return null;
        return currentAdmins[schoolId] || null;
    };

    const currentAdmin = selectedSchool
        ? getCurrentAdmin(selectedSchool.id)
        : null;

    const submit = (e) => {
        e.preventDefault();

        if (currentAdmin) {
            setShowConfirmation(true);
        } else {
            post(route("admin.users.store"));
        }
    };

    const confirmAssignment = () => {
        setShowConfirmation(false);
        post(route("admin.users.store"));
    };

    // Safe check for schools array
    const safeSchools = Array.isArray(schools) ? schools : [];

    return (
        <AdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href={route("admin.users.index")}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to School Admins
                            </Button>
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                Assign New School Admin
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Assign a new school admin to manage a school
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Assign New School Admin" />

            <div className="max-w-2xl mx-auto">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <UserPlus className="w-5 h-5 mr-2" />
                            Assign New School Admin
                        </CardTitle>
                        <CardDescription>
                            Fill in the details below to assign a new school
                            admin.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            {/* School Selection */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">
                                    School Selection
                                </h3>

                                <div className="space-y-2">
                                    <Label htmlFor="school_id">
                                        Select School *
                                    </Label>
                                    <Select
                                        value={data.school_id}
                                        onValueChange={handleSchoolChange}
                                    >
                                        <SelectTrigger
                                            className={
                                                errors.school_id
                                                    ? "border-red-500"
                                                    : ""
                                            }
                                        >
                                            <SelectValue placeholder="Choose a school" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {safeSchools.length > 0 ? (
                                                safeSchools.map((school) => (
                                                    <SelectItem
                                                        key={school.id}
                                                        value={school.id.toString()}
                                                    >
                                                        <div className="flex items-center">
                                                            <Building className="w-4 h-4 mr-2 text-gray-500" />
                                                            {school.name} (
                                                            {school.code})
                                                        </div>
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <div className="px-2 py-1.5 text-sm text-gray-500">
                                                    No schools available.
                                                </div>
                                            )}
                                        </SelectContent>
                                    </Select>
                                    {errors.school_id && (
                                        <p className="text-red-500 text-sm">
                                            {errors.school_id}
                                        </p>
                                    )}
                                </div>

                                {/* Current Admin Warning */}
                                {currentAdmin && (
                                    <Alert className="bg-amber-50 border-amber-200">
                                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                                        <AlertDescription className="text-amber-800">
                                            <strong>Current Admin:</strong>{" "}
                                            {currentAdmin.first_name}{" "}
                                            {currentAdmin.last_name} (
                                            {currentAdmin.email})
                                            <br />
                                            Assigning a new admin will
                                            deactivate the current one.
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {!currentAdmin && selectedSchool && (
                                    <Alert className="bg-blue-50 border-blue-200">
                                        <AlertDescription className="text-blue-800">
                                            This school currently has no
                                            assigned admin.
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </div>

                            {/* Basic Information */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">
                                    New Admin Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="first_name">
                                            First Name *
                                        </Label>
                                        <Input
                                            id="first_name"
                                            type="text"
                                            value={data.first_name}
                                            onChange={(e) =>
                                                setData(
                                                    "first_name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter first name"
                                            className={
                                                errors.first_name
                                                    ? "border-red-500"
                                                    : ""
                                            }
                                        />
                                        {errors.first_name && (
                                            <p className="text-red-500 text-sm">
                                                {errors.first_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="last_name">
                                            Last Name *
                                        </Label>
                                        <Input
                                            id="last_name"
                                            type="text"
                                            value={data.last_name}
                                            onChange={(e) =>
                                                setData(
                                                    "last_name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter last name"
                                            className={
                                                errors.last_name
                                                    ? "border-red-500"
                                                    : ""
                                            }
                                        />
                                        {errors.last_name && (
                                            <p className="text-red-500 text-sm">
                                                {errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">
                                            Email Address *
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData("email", e.target.value)
                                            }
                                            placeholder="user@example.com"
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

                                    <div className="space-y-2">
                                        <Label htmlFor="gender">Gender *</Label>
                                        <Select
                                            value={data.gender}
                                            onValueChange={(value) =>
                                                setData("gender", value)
                                            }
                                        >
                                            <SelectTrigger
                                                className={
                                                    errors.gender
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            >
                                                <SelectValue placeholder="Select gender" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(
                                                    genders || {}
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
                                        {errors.gender && (
                                            <p className="text-red-500 text-sm">
                                                {errors.gender}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Password Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">
                                    Security
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="password">
                                            Password *
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    "password",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter password"
                                            className={
                                                errors.password
                                                    ? "border-red-500"
                                                    : ""
                                            }
                                        />
                                        {errors.password && (
                                            <p className="text-red-500 text-sm">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password_confirmation">
                                            Confirm Password *
                                        </Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData(
                                                    "password_confirmation",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Confirm password"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">
                                    Contact Information
                                </h3>

                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData("phone", e.target.value)
                                        }
                                        placeholder="+251 XXX XXX XXX"
                                        className={
                                            errors.phone ? "border-red-500" : ""
                                        }
                                    />
                                    {errors.phone && (
                                        <p className="text-red-500 text-sm">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Textarea
                                        id="address"
                                        value={data.address}
                                        onChange={(e) =>
                                            setData("address", e.target.value)
                                        }
                                        placeholder="Enter full address"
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
                            </div>

                            {/* Role Information Alert */}
                            <Alert className="bg-blue-50 border-blue-200">
                                <AlertDescription className="text-sm">
                                    <strong>School Admin</strong> - Can manage
                                    their assigned school, including staff,
                                    students, academic setup, and all school
                                    operations. They have full control over
                                    their school's data and can create other
                                    user roles within their school.
                                    <br />
                                    <br />
                                    <strong>Note:</strong> Each school can have
                                    only one active school admin at a time.
                                </AlertDescription>
                            </Alert>

                            {/* Form Actions */}
                            <div className="flex items-center justify-between pt-6 border-t">
                                <Link href={route("admin.users.index")}>
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>

                                <div className="flex space-x-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => reset()}
                                        disabled={processing}
                                    >
                                        Reset Form
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            !data.school_id ||
                                            safeSchools.length === 0
                                        }
                                        className="min-w-[120px]"
                                    >
                                        {processing ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                                Assigning...
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus className="w-4 h-4 mr-2" />
                                                Assign Admin
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Quick Tips Card */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle className="text-sm">Quick Tips</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-sm text-gray-600 space-y-2">
                            <li className="flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                Passwords must be at least 8 characters long
                            </li>
                            <li className="flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                New admin will receive an email notification
                                with login credentials
                            </li>
                            <li className="flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                <strong>
                                    Each school can have only one active School
                                    Admin
                                </strong>
                            </li>
                            <li className="flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                Assigning a new admin will automatically
                                deactivate the previous one
                            </li>
                            <li className="flex items-start">
                                <span className="text-green-500 mr-2">•</span>
                                School Admin can create and manage other users
                                within their assigned school
                            </li>
                        </ul>
                    </CardContent>
                </Card>
            </div>

            {/* Confirmation Dialog */}
            <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center">
                            <AlertTriangle className="w-5 h-5 mr-2 text-amber-600" />
                            Confirm Admin Replacement
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to replace the current school
                            admin?
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <Alert variant="destructive">
                            <AlertDescription>
                                <strong>Current Admin:</strong>{" "}
                                {currentAdmin?.first_name}{" "}
                                {currentAdmin?.last_name}
                                <br />
                                <strong>School:</strong> {selectedSchool?.name}
                                <br />
                                <br />
                                The current admin will be deactivated and lose
                                access to the school management system.
                            </AlertDescription>
                        </Alert>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-medium text-blue-800 mb-2">
                                New Admin Details:
                            </h4>
                            <p className="text-sm text-blue-700">
                                <strong>Name:</strong> {data.first_name}{" "}
                                {data.last_name}
                                <br />
                                <strong>Email:</strong> {data.email}
                                <br />
                                <strong>School:</strong> {selectedSchool?.name}
                            </p>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowConfirmation(false)}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmAssignment}
                            disabled={processing}
                            className="bg-amber-600 hover:bg-amber-700"
                        >
                            {processing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                    Replacing...
                                </>
                            ) : (
                                "Yes, Replace Admin"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
