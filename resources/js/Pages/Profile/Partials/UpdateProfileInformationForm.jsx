import InputError from "@/Components/UI/InputError";
import InputLabel from "@/Components/UI/InputLabel";
import PrimaryButton from "@/Components/UI/PrimaryButton";
import TextInput from "@/Components/UI/TextInput";
import { Transition } from "@headlessui/react";
import { Link, useForm, usePage, router } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { useState, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/UI/avatar";
import { Button } from "@/Components/UI/button";
import { Upload, X, User, Mail, Phone, MapPin, Save } from "lucide-react";
import ConfirmationDialog from "@/Components/UI/confirmation-dialog";

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = "",
}) {
    const user = usePage().props.auth.user;

    const { data, setData, errors, processing, recentlySuccessful } = useForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        profile_img: null,
    });

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
    });

    const [imagePreview, setImagePreview] = useState(
        user.profile_img ? `/storage/${user.profile_img}` : null
    );
    const fileInputRef = useRef(null);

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

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith("image/")) {
                showConfirmation({
                    title: "Invalid File Type",
                    message:
                        "Please select a valid image file (JPEG, PNG, GIF, etc.)",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showConfirmation({
                    title: "File Too Large",
                    message: "Please select an image smaller than 5MB",
                    variant: "warning",
                    confirmText: "OK",
                    onConfirm: () =>
                        setDialogState((prev) => ({ ...prev, open: false })),
                });
                return;
            }

            setData("profile_img", file);

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setData("profile_img", null);
        setImagePreview(
            user.profile_img ? `/storage/${user.profile_img}` : null
        );
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        showConfirmation({
            title: "Update Profile",
            message:
                "Are you sure you want to update your profile information?",
            variant: "default",
            confirmText: "Update Profile",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));

                router.post(
                    route("admin.profile.update"),
                    {
                        _method: "patch",
                        ...data,
                    },
                    {
                        forceFormData: true,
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

    const getInitials = (name) => {
        if (!name) return "U";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
    };

    return (
        <div className={className}>
            <CardHeader>
                <CardTitle className="text-lg font-medium text-gray-900">
                    Profile Information
                </CardTitle>
                <CardDescription>
                    Update your account's profile information and contact
                    details.
                </CardDescription>
            </CardHeader>

            <CardContent>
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

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Profile Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardContent className="space-y-4 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <InputLabel
                                            htmlFor="first_name"
                                            value="First Name"
                                        />
                                        <TextInput
                                            id="first_name"
                                            className="mt-1 block w-full"
                                            value={data.first_name}
                                            onChange={(e) =>
                                                setData(
                                                    "first_name",
                                                    e.target.value
                                                )
                                            }
                                            required
                                            isFocused
                                            autoComplete="given-name"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.first_name}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <InputLabel
                                            htmlFor="last_name"
                                            value="Last Name"
                                        />
                                        <TextInput
                                            id="last_name"
                                            className="mt-1 block w-full"
                                            value={data.last_name}
                                            onChange={(e) =>
                                                setData(
                                                    "last_name",
                                                    e.target.value
                                                )
                                            }
                                            required
                                            autoComplete="family-name"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.last_name}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <InputLabel htmlFor="email" value="Email" />
                                    <TextInput
                                        id="email"
                                        type="email"
                                        className="mt-1 block w-full"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData("email", e.target.value)
                                        }
                                        required
                                        autoComplete="email"
                                    />
                                    <InputError
                                        className="mt-2"
                                        message={errors.email}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <InputLabel
                                            htmlFor="phone"
                                            value="Phone Number"
                                        />
                                        <TextInput
                                            id="phone"
                                            type="tel"
                                            className="mt-1 block w-full"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData("phone", e.target.value)
                                            }
                                            autoComplete="tel"
                                            placeholder="+251 XXX XXX XXX"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.phone}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <InputLabel
                                            htmlFor="address"
                                            value="Address"
                                        />
                                        <TextInput
                                            id="address"
                                            className="mt-1 block w-full"
                                            value={data.address}
                                            onChange={(e) =>
                                                setData(
                                                    "address",
                                                    e.target.value
                                                )
                                            }
                                            autoComplete="street-address"
                                        />
                                        <InputError
                                            className="mt-2"
                                            message={errors.address}
                                        />
                                    </div>
                                </div>

                                {mustVerifyEmail &&
                                    user.email_verified_at === null && (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                            <p className="text-sm text-yellow-800">
                                                Your email address is
                                                unverified.
                                                <Link
                                                    href={route(
                                                        "verification.send"
                                                    )}
                                                    method="post"
                                                    as="button"
                                                    className="underline text-sm text-yellow-600 hover:text-yellow-500 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 ml-1"
                                                >
                                                    Click here to re-send the
                                                    verification email.
                                                </Link>
                                            </p>

                                            {status ===
                                                "verification-link-sent" && (
                                                <div className="mt-2 text-sm font-medium text-green-600">
                                                    A new verification link has
                                                    been sent to your email
                                                    address.
                                                </div>
                                            )}
                                        </div>
                                    )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Profile Image and Actions */}
                    <div className="space-y-6">
                        {/* Profile Image */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Image</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-col items-center space-y-4">
                                    <div className="relative">
                                        <Avatar className="h-32 w-32 border-2 border-border">
                                            <AvatarImage
                                                src={imagePreview}
                                                alt={`${user.first_name} ${user.last_name}`}
                                                className="object-cover"
                                            />
                                            <AvatarFallback className="bg-[#1D437F] text-white text-lg font-semibold">
                                                {getInitials(
                                                    `${user.first_name} ${user.last_name}`
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                        {imagePreview && data.profile_img && (
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                className="absolute -top-2 -right-2 w-8 h-8 rounded-full p-0"
                                                onClick={removeImage}
                                                disabled={processing}
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>

                                    <div className="text-center">
                                        <p className="text-sm text-muted-foreground mb-2">
                                            Upload a new profile image (max 5MB)
                                        </p>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            accept="image/*"
                                            className="hidden"
                                            disabled={processing}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={triggerFileInput}
                                            disabled={processing}
                                            className="flex items-center space-x-2"
                                        >
                                            <Upload className="w-4 h-4" />
                                            <span>
                                                {imagePreview
                                                    ? "Change Image"
                                                    : "Upload Image"}
                                            </span>
                                        </Button>
                                        <p className="text-xs text-gray-500 mt-2">
                                            JPEG, PNG, GIF. Max 5MB.
                                            Recommended: 256x256 pixels.
                                        </p>
                                        {user.profile_img &&
                                            !data.profile_img && (
                                                <p className="text-xs text-gray-500">
                                                    Current image will be kept
                                                    if no new image is selected.
                                                </p>
                                            )}
                                        <InputError
                                            message={errors.profile_img}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Button
                                    onClick={handleSubmit}
                                    disabled={processing}
                                    className="w-full"
                                >
                                    {processing ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-2" />
                                            Update Profile
                                        </>
                                    )}
                                </Button>

                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out"
                                    leaveTo="opacity-0"
                                >
                                    <p className="text-sm text-green-600 text-center">
                                        Saved successfully!
                                    </p>
                                </Transition>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </CardContent>
        </div>
    );
}
