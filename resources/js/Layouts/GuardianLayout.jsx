import { Head, Link, usePage } from "@inertiajs/react";
import { useState } from "react";
import ApplicationLogo from "@/Components/UI/ApplicationLogo";
import { Button } from "@/Components/UI/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/Components/UI/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/UI/avatar";
import {
    BarChart3,
    Users,
    BookOpen,
    Calendar,
    Settings,
    Bell,
    FileText,
    Award,
    UserCheck,
    CreditCard,
    MessageSquare,
} from "lucide-react";
import { Toaster } from "sonner";
import ToastProvider from "@/Components/UI/toast-provider";

export default function GuardianLayout({ children, header }) {
    const { auth } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        {
            name: "Dashboard",
            route: "guardian.dashboard",
            icon: <BarChart3 className="w-5 h-5" />,
        },
        {
            name: "My Children",
            route: "guardian.children.index",
            icon: <Users className="w-5 h-5" />,
        },
        {
            name: "Attendance",
            route: "guardian.attendance.index",
            icon: <UserCheck className="w-5 h-5" />,
        },
        {
            name: "Grades",
            route: "guardian.grades.index",
            icon: <Award className="w-5 h-5" />,
        },
        {
            name: "Timetable",
            route: "guardian.timetable.index",
            icon: <Calendar className="w-5 h-5" />,
        },
        {
            name: "Assignments",
            route: "guardian.assignments.index",
            icon: <FileText className="w-5 h-5" />,
        },
        {
            name: "Fee Payments",
            route: "guardian.payments.index",
            icon: <CreditCard className="w-5 h-5" />,
        },
        {
            name: "Messages",
            route: "guardian.messages.index",
            icon: <MessageSquare className="w-5 h-5" />,
        },
        {
            name: "Settings",
            route: "guardian.settings",
            icon: <Settings className="w-5 h-5" />,
        },
    ];

    const getInitials = (name) => {
        if (!name) return "G";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase();
    };

    const getProfileImageUrl = () => {
        if (auth.user?.profile_img) {
            return `/storage/${auth.user.profile_img}`;
        }
        return null;
    };

    const isActiveRoute = (routeName) => {
        try {
            const currentRoute = route().current();

            if (routeName === "guardian.dashboard") {
                return currentRoute === "guardian.dashboard";
            }

            return currentRoute?.startsWith(routeName.replace(/\.index$/, ""));
        } catch (error) {
            console.warn(`Route check failed:`, error);
            return false;
        }
    };

    const getRoute = (routeName) => {
        try {
            return route(routeName);
        } catch (error) {
            console.warn(`Route ${routeName} not found:`, error);
            return "#";
        }
    };

    const isDashboard = route().current() === "guardian.dashboard";

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <ToastProvider />
            <Toaster
                richColors
                closeButton
                expand={true}
                theme="light"
                position="top-right"
                className="z-50"
            />

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                } lg:translate-x-0 transition-transform duration-300 ease-in-out border-r border-[#AAABAB]/30`}
            >
                {/* Sidebar Header */}
                <div className="flex items-center justify-between h-20 px-6 bg-gradient-to-r from-[#1D437F] to-[#469FC9]">
                    <Link
                        href={route("guardian.dashboard")}
                        className="flex items-center space-x-3"
                    >
                        <ApplicationLogo className="h-10 w-auto text-white" />
                        <div className="flex flex-col">
                            <span className="font-bold text-white text-lg">
                                RSMS
                            </span>
                            <span className="text-white/80 text-xs">
                                Parent Portal
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="mt-8 px-4 space-y-2">
                    {navigation.map((item) => {
                        const active = isActiveRoute(item.route);
                        return (
                            <Link
                                key={item.name}
                                href={getRoute(item.route)}
                                className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                                    active
                                        ? "bg-[#1D437F] text-white shadow-lg transform scale-[1.02]"
                                        : "text-gray-700 hover:bg-[#469FC9] hover:text-white hover:shadow-md"
                                }`}
                            >
                                <span
                                    className={`mr-3 transition-colors ${
                                        active
                                            ? "text-white"
                                            : "text-[#1D437F] group-hover:text-white"
                                    }`}
                                >
                                    {item.icon}
                                </span>
                                {item.name}
                                {active && (
                                    <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Sidebar Footer */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#AAABAB]/20 bg-white">
                    <div className="flex items-center space-x-3 p-3 rounded-lg bg-[#635E28]/5 border border-[#635E28]/10">
                        <div className="w-2 h-8 bg-[#635E28] rounded-full"></div>
                        <div className="flex-1">
                            <p className="text-xs font-medium text-[#635E28]">
                                Parent Status
                            </p>
                            <p className="text-xs text-[#635E28]/70">
                                Active - Monitoring{" "}
                                {auth.user?.children_count || 0} Children
                            </p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
                {/* Top Bar */}
                <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-[#AAABAB]/30">
                    <div className="flex justify-between items-center h-20 px-4 sm:px-6 lg:px-8">
                        {/* Left side */}
                        <div className="flex items-center space-x-4 lg:space-x-6">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden text-[#1D437F] hover:bg-[#1D437F] hover:text-white border-0"
                            >
                                ☰
                            </Button>

                            {/* Static Parent Portal Title */}
                            <div>
                                <h1 className="text-lg lg:text-xl font-bold text-[#1D437F]">
                                    Parent Portal
                                </h1>
                                {isDashboard && (
                                    <p className="text-xs lg:text-sm text-[#AAABAB] hidden sm:block">
                                        Welcome back, {auth.user?.first_name}
                                    </p>
                                )}
                                {isDashboard && (
                                    <p className="text-xs text-[#AAABAB] sm:hidden">
                                        Welcome, {auth.user?.first_name}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Right side - User controls */}
                        <div className="flex items-center space-x-3 lg:space-x-4">
                            {/* Notifications Button */}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="relative h-9 w-9 text-[#AAABAB] hover:text-[#1D437F] hover:bg-[#1D437F]/10 rounded-full"
                            >
                                <div className="w-2 h-2 bg-[#9F2E41] rounded-full absolute top-2 right-2"></div>
                                <Bell className="w-4 h-4" />
                            </Button>

                            {/* Profile Dropdown */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        className="relative h-9 w-9 lg:h-10 lg:w-10 rounded-full border-2 border-[#469FC9] hover:border-[#1D437F] transition-colors p-0"
                                    >
                                        <Avatar className="h-full w-full">
                                            <AvatarImage
                                                src={getProfileImageUrl()}
                                                alt={auth.user?.name}
                                                className="object-cover"
                                            />
                                            <AvatarFallback className="bg-[#1D437F] text-white text-xs lg:text-sm font-semibold">
                                                {getInitials(auth.user?.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    className="w-64 border border-[#AAABAB]/30 shadow-xl"
                                    align="end"
                                    forceMount
                                >
                                    <DropdownMenuLabel className="font-normal bg-gradient-to-r from-[#1D437F] to-[#469FC9] text-white p-0">
                                        <div className="flex flex-col space-y-1 p-3">
                                            <div className="flex items-center space-x-3">
                                                <Avatar className="h-12 w-12 border-2 border-white">
                                                    <AvatarImage
                                                        src={getProfileImageUrl()}
                                                        alt={auth.user?.name}
                                                        className="object-cover"
                                                    />
                                                    <AvatarFallback className="bg-white text-[#1D437F] text-sm font-semibold">
                                                        {getInitials(
                                                            auth.user?.name
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <p className="text-sm font-semibold leading-none">
                                                        {auth.user?.name}
                                                    </p>
                                                    <p className="text-xs leading-none text-white/80 mt-1">
                                                        {auth.user?.email}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-1 mt-2">
                                                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                                <p className="text-xs text-white/80">
                                                    Parent/Guardian
                                                </p>
                                            </div>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        asChild
                                        className="cursor-pointer hover:bg-[#469FC9] hover:text-white transition-colors"
                                    >
                                        <Link
                                            href={route(
                                                "guardian.profile.edit"
                                            )}
                                            className="flex items-center w-full px-2 py-2"
                                        >
                                            <Users className="w-4 h-4 mr-2" />
                                            Profile Settings
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        asChild
                                        className="cursor-pointer hover:bg-[#469FC9] hover:text-white transition-colors"
                                    >
                                        <Link
                                            href={route("guardian.settings")}
                                            className="flex items-center w-full px-2 py-2"
                                        >
                                            <Settings className="w-4 h-4 mr-2" />
                                            Parent Settings
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        asChild
                                        className="cursor-pointer hover:bg-[#9F2E41] hover:text-white transition-colors"
                                    >
                                        <Link
                                            href={route("logout")}
                                            method="post"
                                            as="button"
                                            className="w-full flex items-center px-2 py-2"
                                        >
                                            <svg
                                                className="w-4 h-4 mr-2"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                                />
                                            </svg>
                                            Log Out
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>

                {/* Page Content */}
                <main className="flex-1 bg-gray-50">
                    {header && (
                        <header className="bg-white shadow-sm border-b border-[#AAABAB]/30">
                            <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                                {header}
                            </div>
                        </header>
                    )}
                    <div className="py-6">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            {children}
                        </div>
                    </div>
                </main>
            </div>

            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
}
