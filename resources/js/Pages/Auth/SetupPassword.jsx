import InputError from "@/Components/UI/InputError";
import InputLabel from "@/Components/UI/InputLabel";
import PrimaryButton from "@/Components/UI/PrimaryButton";
import TextInput from "@/Components/UI/TextInput";
import GuestLayout from "@/Layouts/GuestLayout";
import { Head, useForm } from "@inertiajs/react";
import { Eye, EyeOff, Lock, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function SetupPassword({ email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: "",
        password_confirmation: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post(route("password.setup.store"));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50/30 flex items-center justify-center p-4">
            <Head title="Set Up Your Password" />

            {/* Background Decoration */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-500/5 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                    </div>

                    <h1 className="text-3xl font-bold text-primary mb-3">
                        Set Your Password
                    </h1>
                    <p className="text-[hsl(var(--grey))] text-sm">
                        Email verified successfully! Now set your password to
                        continue.
                    </p>
                    {email && (
                        <p className="text-green-600 text-sm font-medium mt-2">
                            {email}
                        </p>
                    )}
                </div>

                {/* Password Setup Card */}
                <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-white/20 p-8">
                    <form onSubmit={submit} className="space-y-6">
                        {/* Password Field */}
                        <div className="space-y-2">
                            <InputLabel
                                htmlFor="password"
                                value="New Password"
                                className="text-primary font-semibold text-sm"
                            />

                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-[hsl(var(--grey))]" />
                                </div>
                                <TextInput
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={data.password}
                                    className="block w-full pl-10 pr-12 py-3 border border-[hsl(var(--grey))]/30 rounded-2xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                    autoComplete="new-password"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData("password", e.target.value)
                                    }
                                    placeholder="Enter your new password"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5 text-[hsl(var(--grey))] hover:text-primary transition-colors" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-[hsl(var(--grey))] hover:text-primary transition-colors" />
                                    )}
                                </button>
                            </div>

                            <InputError
                                message={errors.password}
                                className="text-sm"
                            />
                        </div>

                        {/* Confirm Password Field */}
                        <div className="space-y-2">
                            <InputLabel
                                htmlFor="password_confirmation"
                                value="Confirm New Password"
                                className="text-primary font-semibold text-sm"
                            />

                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-[hsl(var(--grey))]" />
                                </div>
                                <TextInput
                                    id="password_confirmation"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    className="block w-full pl-10 pr-12 py-3 border border-[hsl(var(--grey))]/30 rounded-2xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                    autoComplete="new-password"
                                    onChange={(e) =>
                                        setData(
                                            "password_confirmation",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Confirm your new password"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="h-5 w-5 text-[hsl(var(--grey))] hover:text-primary transition-colors" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-[hsl(var(--grey))] hover:text-primary transition-colors" />
                                    )}
                                </button>
                            </div>

                            <InputError
                                message={errors.password_confirmation}
                                className="text-sm"
                            />
                        </div>

                        {/* Submit Button */}
                        <PrimaryButton
                            className="w-full bg-gradient-to-r from-green-600 to-primary hover:from-green-700 hover:to-primary/90 text-white py-3.5 rounded-2xl font-semibold text-base shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            disabled={processing}
                        >
                            {processing ? (
                                <div className="flex items-center justify-center">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                                    Setting up...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    Set Password & Continue
                                </div>
                            )}
                        </PrimaryButton>
                    </form>

                    {/* Help Text */}
                    <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                        <p className="text-blue-700 text-xs text-center">
                            After setting your password, you'll be redirected to
                            login with your new credentials.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
