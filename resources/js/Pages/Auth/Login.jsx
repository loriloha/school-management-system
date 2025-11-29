import { Checkbox } from "@/Components/UI/Checkbox";
import InputError from "@/Components/UI/InputError";
import InputLabel from "@/Components/UI/InputLabel";
import PrimaryButton from "@/Components/UI/PrimaryButton";
import TextInput from "@/Components/UI/TextInput";
import GuestLayout from "@/Layouts/GuestLayout";
import { Head, Link, useForm, usePage, router } from "@inertiajs/react";
import ApplicationLogo from "@/Components/UI/ApplicationLogo";
import {
    Eye,
    EyeOff,
    Lock,
    Mail,
    ArrowRight,
    School,
    AlertCircle,
    MailCheck,
} from "lucide-react";
import { useState } from "react";

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const { props } = usePage();

    // Safely access flash messages
    const flash = props.flash || {};
    const verificationRequired = flash.verification_required;
    const verificationEmail = flash.email;
    const errorMessage = flash.error;

    const [showPassword, setShowPassword] = useState(false);
    const [resending, setResending] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post(route("login"), {
            onFinish: () => reset("password"),
        });
    };

    // Function to resend verification email - FIXED VERSION
    const resendVerification = () => {
        setResending(true);

        // Use the route that works for unauthenticated users
        router.post(
            route("verification.resend.from-login"),
            {},
            {
                onFinish: () => {
                    setResending(false);
                },
                onSuccess: () => {
                    // Success message will come from the backend flash data
                },
                onError: (errors) => {
                    console.error("Failed to resend verification:", errors);
                },
            }
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center p-4">
            <Head title="Log in to Rammis E-School" />

            {/* Background Decoration */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[hsl(var(--olive))]/5 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-6">
                        <div className="flex items-center gap-3">
                            <ApplicationLogo className="h-12 w-auto text-primary" />
                            <div className="flex flex-col text-left">
                                <span className="font-bold text-primary text-xl">
                                    Rammis Bank
                                </span>
                                <span className="text-[hsl(var(--grey))] text-xs tracking-wide">
                                    E-School Management
                                </span>
                            </div>
                        </div>
                    </div>

                    <h1 className="text-3xl font-bold text-primary mb-3">
                        Welcome Back
                    </h1>
                    <p className="text-[hsl(var(--grey))] text-sm">
                        Sign in to access your school management portal
                    </p>
                </div>

                {/* Login Card */}
                <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-white/20 p-8">
                    {/* Success Message */}
                    {status && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl text-green-700 text-sm font-medium">
                            {status}
                        </div>
                    )}

                    {/* Verification Required Message */}
                    {verificationRequired && (
                        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                            <div className="flex items-start space-x-3">
                                <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <h3 className="text-amber-800 font-semibold text-sm mb-1">
                                        Email Verification Required
                                    </h3>
                                    <p className="text-amber-700 text-sm mb-3">
                                        {errorMessage ||
                                            "Please verify your email address before logging in."}
                                    </p>
                                    {verificationEmail && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-amber-600 text-xs">
                                                Verification sent to:{" "}
                                                <strong>
                                                    {verificationEmail}
                                                </strong>
                                            </span>
                                            <button
                                                onClick={resendVerification}
                                                disabled={resending}
                                                className="text-amber-700 hover:text-amber-800 text-xs font-medium flex items-center space-x-1 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {resending ? (
                                                    <>
                                                        <div className="w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                                                        <span>Sending...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <MailCheck className="h-3 w-3" />
                                                        <span>
                                                            Resend Email
                                                        </span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Regular Error Message (not verification related) */}
                    {errorMessage && !verificationRequired && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium">
                            {errorMessage}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-6">
                        {/* Email Field */}
                        <div className="space-y-2">
                            <InputLabel
                                htmlFor="email"
                                value="Email Address"
                                className="text-primary font-semibold text-sm"
                            />

                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-[hsl(var(--grey))]" />
                                </div>
                                <TextInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    className="block w-full pl-10 pr-4 py-3 border border-[hsl(var(--grey))]/30 rounded-2xl focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                                    autoComplete="email"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData("email", e.target.value)
                                    }
                                    placeholder="Enter your email address"
                                />
                            </div>

                            <InputError
                                message={errors.email}
                                className="text-sm"
                            />
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <InputLabel
                                htmlFor="password"
                                value="Password"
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
                                    autoComplete="current-password"
                                    onChange={(e) =>
                                        setData("password", e.target.value)
                                    }
                                    placeholder="Enter your password"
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

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 cursor-pointer group">
                                <Checkbox
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) =>
                                        setData("remember", e.target.checked)
                                    }
                                    className="border-[hsl(var(--grey))]/30 checked:bg-primary checked:border-primary transition-all duration-200"
                                />
                                <span className="text-sm text-[hsl(var(--grey))] group-hover:text-primary transition-colors">
                                    Remember me
                                </span>
                            </label>

                            {canResetPassword && (
                                <Link
                                    href={route("password.request")}
                                    className="text-sm text-secondary hover:text-primary transition-colors font-medium"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>

                        {/* Login Button */}
                        <PrimaryButton
                            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white py-3.5 rounded-2xl font-semibold text-base shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            disabled={processing}
                        >
                            {processing ? (
                                <div className="flex items-center justify-center">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                                    Signing in...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    Sign In
                                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )}
                        </PrimaryButton>
                    </form>

                    {/* Verification Help Text */}
                    {verificationRequired && (
                        <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                            <p className="text-blue-700 text-xs text-center">
                                Didn't receive the verification email? Check
                                your spam folder or contact support.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer Links */}
                <div className="text-center mt-6 space-y-3">
                    <p className="text-xs text-[hsl(var(--grey))]">
                        By signing in, you agree to our{" "}
                        <a
                            href="#"
                            className="text-secondary hover:text-primary transition-colors font-medium"
                        >
                            Terms of Service
                        </a>{" "}
                        and{" "}
                        <a
                            href="#"
                            className="text-secondary hover:text-primary transition-colors font-medium"
                        >
                            Privacy Policy
                        </a>
                    </p>

                    <div className="flex items-center justify-center space-x-4 text-xs text-[hsl(var(--grey))]">
                        <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span>System Status: Operational</span>
                        </div>
                        <span>•</span>
                        <span>Version 1.0</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
