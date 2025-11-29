// Welcome.jsx
import { Head, Link } from "@inertiajs/react";
import { useState } from "react";
import ApplicationLogo from "@/Components/UI/ApplicationLogo";
import { Button } from "@/Components/UI/button";
import { Card, CardContent } from "@/Components/UI/card";
import {
    Home,
    School,
    Users,
    BookOpen,
    CreditCard,
    Monitor,
    Mail,
    Phone,
    MapPin,
    ArrowRight,
    CheckCircle2,
    TrendingUp,
    Shield,
    Zap,
    Book,
    GraduationCap,
    DollarSign,
    Building,
    Smartphone,
    Globe,
} from "lucide-react";

export default function Welcome({
    stats,
    recentSchools,
    paymentChannels,
    chartData,
}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const features = [
        {
            icon: <BookOpen className="w-8 h-8" />,
            title: "E-library Management",
            description:
                "Easily manage library items and track borrowing of both teachers and students.",
            color: "from-primary to-secondary",
        },
        {
            icon: <School className="w-8 h-8" />,
            title: "E-learning and Grading",
            description:
                "Effortlessly conduct online examinations, enter marks, and share customized report cards with parents.",
            color: "from-secondary to-primary",
        },
        {
            icon: <CreditCard className="w-8 h-8" />,
            title: "Fees Management",
            description:
                "Automatic fees collection, tax calculation, late fees management, and monitor fee defaulters.",
            color: "from-primary to-[hsl(var(--olive))]",
        },
        {
            icon: <Monitor className="w-8 h-8" />,
            title: "Online Classroom",
            description:
                "Prepare teachers, students, and the whole school to interact from anywhere at any time.",
            color: "from-[hsl(var(--olive))] to-secondary",
        },
        {
            icon: <Users className="w-8 h-8" />,
            title: "Paperless Admission",
            description:
                "Verify documents digitally, collect admission fees, and automatically allot batches & subjects.",
            color: "from-secondary to-primary",
        },
        {
            icon: <Home className="w-8 h-8" />,
            title: "Real-time Reports",
            description:
                "View all necessary reports concerning fees, academics, attendance with just one click.",
            color: "from-primary to-secondary",
        },
    ];

    // Use real data from backend with fallbacks
    const realStats = [
        {
            label: "Active Schools",
            value: stats?.active_schools?.toString() || "0",
            icon: <School className="w-5 h-5" />,
            description: "Schools using our platform",
        },
        {
            label: "Students Enrolled",
            value: stats?.students_enrolled?.toString() || "0",
            icon: <Users className="w-5 h-5" />,
            description: "Total students registered",
        },
        {
            label: "Teachers",
            value: stats?.total_teachers?.toString() || "0",
            icon: <GraduationCap className="w-5 h-5" />,
            description: "Active teaching staff",
        },
        {
            label: "Success Rate",
            value: stats?.success_rate || "98%",
            icon: <TrendingUp className="w-5 h-5" />,
            description: "Platform performance",
        },
        {
            label: "Total Classes",
            value: stats?.total_classes?.toString() || "0",
            icon: <Book className="w-5 h-5" />,
            description: "Active classes",
        },
        {
            label: "Revenue Generated",
            value: `$${stats?.total_revenue || "0.00"}`,
            icon: <DollarSign className="w-5 h-5" />,
            description: "Total fees processed",
        },
    ];

    // Payment channel icons mapping
    const getPaymentIcon = (iconName) => {
        switch (iconName) {
            case "building":
                return <Building className="w-5 h-5 text-white" />;
            case "smartphone":
                return <Smartphone className="w-5 h-5 text-white" />;
            case "mobile":
                return <Smartphone className="w-5 h-5 text-white" />;
            case "globe":
                return <Globe className="w-5 h-5 text-white" />;
            default:
                return <CreditCard className="w-5 h-5 text-white" />;
        }
    };

    // Recent schools section
    const RecentSchoolsSection = () => (
        <div className="mt-16 bg-white rounded-3xl p-8 shadow-lg border border-border">
            <h3 className="text-2xl font-bold text-primary mb-6 text-center">
                Recently Joined Schools
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentSchools && recentSchools.length > 0 ? (
                    recentSchools.map((school, index) => (
                        <Card
                            key={school.id}
                            className="border-0 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
                        >
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <h4 className="font-bold text-primary text-lg">
                                        {school.name}
                                    </h4>
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            school.is_active
                                                ? "bg-green-100 text-green-800"
                                                : "bg-red-100 text-red-800"
                                        }`}
                                    >
                                        {school.is_active
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </div>
                                <div className="space-y-2 text-sm text-[hsl(var(--grey))]">
                                    <div className="flex justify-between">
                                        <span>Type:</span>
                                        <span className="font-medium capitalize">
                                            {school.type}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Level:</span>
                                        <span className="font-medium capitalize">
                                            {school.level}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Students:</span>
                                        <span className="font-medium">
                                            {school.students_count}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Teachers:</span>
                                        <span className="font-medium">
                                            {school.teachers_count}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Established:</span>
                                        <span className="font-medium">
                                            {school.establishment_year}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-3 text-center py-8 text-[hsl(var(--grey))]">
                        No schools registered yet. Be the first to join!
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background">
            <Head title="Rammis E-School Management" />

            {/* Navigation */}
            <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-border sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        {/* Logo */}
                        <div className="flex items-center space-x-3">
                            <ApplicationLogo className="h-12 w-auto text-primary" />
                            <div className="flex flex-col">
                                <span className="font-bold text-primary text-xl">
                                    Rammis Bank
                                </span>
                                <span className="text-[hsl(var(--grey))] text-xs tracking-wide">
                                    E-School Management
                                </span>
                            </div>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden lg:flex items-center space-x-8">
                            <a
                                href="#home"
                                className="text-primary font-medium hover:text-secondary transition-colors text-sm"
                            >
                                Home
                            </a>
                            <a
                                href="#features"
                                className="text-primary font-medium hover:text-secondary transition-colors text-sm"
                            >
                                Features
                            </a>
                            <a
                                href="#schools"
                                className="text-primary font-medium hover:text-secondary transition-colors text-sm"
                            >
                                Schools
                            </a>
                            <a
                                href="#payment"
                                className="text-primary font-medium hover:text-secondary transition-colors text-sm"
                            >
                                Payment
                            </a>
                            <a
                                href="#contact"
                                className="text-primary font-medium hover:text-secondary transition-colors text-sm"
                            >
                                Contact
                            </a>

                            <Button
                                asChild
                                className="bg-primary hover:bg-secondary text-primary-foreground px-6 py-2.5 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 group"
                            >
                                <Link
                                    href="/login"
                                    className="flex items-center gap-2"
                                >
                                    Login
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                        </div>

                        {/* Mobile menu button */}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden text-primary hover:bg-primary/10"
                        >
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            </svg>
                        </Button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {mobileMenuOpen && (
                    <div className="lg:hidden bg-white border-t border-border px-4 py-4 space-y-3 animate-fade-in-up">
                        <a
                            href="#home"
                            className="block text-primary font-medium py-2 hover:text-secondary transition-colors"
                        >
                            Home
                        </a>
                        <a
                            href="#features"
                            className="block text-primary font-medium py-2 hover:text-secondary transition-colors"
                        >
                            Features
                        </a>
                        <a
                            href="#schools"
                            className="block text-primary font-medium py-2 hover:text-secondary transition-colors"
                        >
                            Schools
                        </a>
                        <a
                            href="#payment"
                            className="block text-primary font-medium py-2 hover:text-secondary transition-colors"
                        >
                            Payment
                        </a>
                        <a
                            href="#contact"
                            className="block text-primary font-medium py-2 hover:text-secondary transition-colors"
                        >
                            Contact
                        </a>
                        <Button
                            asChild
                            className="w-full bg-primary hover:bg-secondary text-primary-foreground py-2.5 rounded-full"
                        >
                            <Link href="/login">Login</Link>
                        </Button>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section
                id="home"
                className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-secondary text-white"
            >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                    <div className="text-center space-y-8">
                        <h1 className="text-5xl lg:text-7xl font-bold leading-tight animate-fade-in-up">
                            <span className="block text-balance">
                                Transform Your School
                            </span>
                            <span className="block bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
                                Into a Digital Powerhouse
                            </span>
                        </h1>

                        <p className="text-xl lg:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed animate-fade-in-up text-balance">
                            Automate all your school operations with Rammis
                            Bank's comprehensive digital platform. From
                            admissions to graduations, we've got you covered.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up">
                            <Button
                                asChild
                                size="lg"
                                className="bg-white text-primary hover:bg-blue-50 px-8 py-6 rounded-full text-lg font-semibold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300 group"
                            >
                                <Link
                                    href="/login"
                                    className="flex items-center gap-2"
                                >
                                    Get Started
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>

                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="bg-transparent border-2 border-white text-white hover:bg-white/10 px-8 py-6 rounded-full text-lg font-semibold backdrop-blur-sm"
                            >
                                <a href="#features">Explore Features</a>
                            </Button>
                        </div>

                        {/* Stats Bar - Updated with real data */}
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 max-w-6xl mx-auto pt-12 animate-fade-in-up">
                            {realStats.map((stat, index) => (
                                <div
                                    key={index}
                                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 hover:bg-white/15 transition-all duration-300 hover:scale-105"
                                >
                                    <div className="flex items-center justify-center gap-2 mb-2 text-secondary">
                                        {stat.icon}
                                    </div>
                                    <div className="text-2xl font-bold mb-1">
                                        {stat.value}
                                    </div>
                                    <div className="text-sm text-blue-200 font-medium">
                                        {stat.label}
                                    </div>
                                    <div className="text-xs text-blue-300 mt-1">
                                        {stat.description}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Wave Divider */}
                <div className="absolute bottom-0 left-0 right-0">
                    <svg
                        viewBox="0 0 1440 120"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-full h-auto"
                    >
                        <path
                            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
                            fill="white"
                        />
                    </svg>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center gap-2 bg-[hsl(var(--olive))]/10 text-[hsl(var(--olive))] rounded-full px-4 py-2 text-sm font-semibold mb-6">
                            <Zap className="w-4 h-4" />
                            Comprehensive Features
                        </div>
                        <h2 className="text-4xl lg:text-6xl font-bold text-primary mb-6 text-balance">
                            Everything Your School Needs
                        </h2>
                        <p className="text-xl text-[hsl(var(--grey))] max-w-3xl mx-auto leading-relaxed text-balance">
                            Streamline your educational institution with Rammis
                            Bank's all-in-one digital solution designed for
                            modern education
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <Card
                                key={index}
                                className="border-0 rounded-3xl shadow-sm hover:shadow-2xl transition-all duration-500 hover:transform hover:scale-[1.03] group bg-gradient-to-br from-white to-gray-50 overflow-hidden relative"
                            >
                                {/* Hover Gradient Overlay */}
                                <div
                                    className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                                ></div>

                                <CardContent className="p-8 relative">
                                    <div
                                        className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg`}
                                    >
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-primary mb-4 group-hover:text-secondary transition-colors">
                                        {feature.title}
                                    </h3>
                                    <p className="text-[hsl(var(--grey))] leading-relaxed mb-4">
                                        {feature.description}
                                    </p>
                                    <div className="flex items-center text-secondary font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        Learn more
                                        <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Benefits Section */}
                    <div className="mt-24 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-3xl p-12 border border-primary/10">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <h3 className="text-3xl lg:text-4xl font-bold text-primary mb-6 text-balance">
                                    Why Schools Choose Rammis
                                </h3>
                                <div className="space-y-4">
                                    {[
                                        "Reduce administrative workload by 70%",
                                        "Improve parent-teacher communication",
                                        "Real-time insights and analytics",
                                        "Secure and compliant data management",
                                        "24/7 dedicated support team",
                                    ].map((benefit, index) => (
                                        <div
                                            key={index}
                                            className="flex items-start gap-3"
                                        >
                                            <CheckCircle2 className="w-6 h-6 text-[hsl(var(--olive))] flex-shrink-0 mt-0.5" />
                                            <span className="text-lg text-primary">
                                                {benefit}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="relative">
                                <div className="aspect-square bg-gradient-to-br from-primary to-secondary rounded-3xl flex items-center justify-center text-white shadow-2xl">
                                    <div className="text-center p-8">
                                        <div className="text-6xl font-bold mb-4">
                                            {stats?.success_rate || "98%"}
                                        </div>
                                        <div className="text-xl">
                                            Customer Satisfaction
                                        </div>
                                        <div className="text-sm text-blue-200 mt-2">
                                            Based on{" "}
                                            {stats?.active_schools || "0"}{" "}
                                            schools
                                        </div>
                                    </div>
                                </div>
                                {/* Floating Elements */}
                                <div className="absolute -top-6 -right-6 w-24 h-24 bg-[hsl(var(--red))] rounded-2xl opacity-20 animate-float"></div>
                                <div
                                    className="absolute -bottom-6 -left-6 w-32 h-32 bg-[hsl(var(--olive))] rounded-2xl opacity-20 animate-float"
                                    style={{ animationDelay: "1s" }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Recent Schools Section */}
            <section
                id="schools"
                className="py-24 bg-gradient-to-br from-gray-50 to-blue-50/30"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-semibold mb-6">
                            <School className="w-4 h-4" />
                            Our Network
                        </div>
                        <h2 className="text-4xl lg:text-6xl font-bold text-primary mb-6 text-balance">
                            Growing School Community
                        </h2>
                        <p className="text-xl text-[hsl(var(--grey))] max-w-3xl mx-auto text-balance">
                            Join {stats?.active_schools || "0"} schools already
                            transforming their operations with Rammis
                        </p>
                    </div>
                    <RecentSchoolsSection />
                </div>
            </section>

            {/* Payment Channels Section */}
            <section
                id="payment"
                className="py-24 bg-gradient-to-br from-gray-50 to-blue-50/30"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center gap-2 bg-secondary/10 text-secondary rounded-full px-4 py-2 text-sm font-semibold mb-6">
                            <CreditCard className="w-4 h-4" />
                            Payment Options
                        </div>
                        <h2 className="text-4xl lg:text-6xl font-bold text-primary mb-6 text-balance">
                            Flexible Payment Channels
                        </h2>
                        <p className="text-xl text-[hsl(var(--grey))] max-w-3xl mx-auto text-balance">
                            Multiple convenient payment options available
                            through Rammis Bank's secure network
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {paymentChannels &&
                            paymentChannels.map((channel, index) => (
                                <Card
                                    key={index}
                                    className="border-0 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 bg-white group hover:scale-105"
                                >
                                    <CardContent className="p-6">
                                        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
                                            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
                                                {getPaymentIcon(channel.icon)}
                                            </div>
                                            <h3 className="text-lg font-bold text-primary group-hover:text-secondary transition-colors">
                                                {channel.provider}
                                            </h3>
                                        </div>
                                        <div className="space-y-2">
                                            {channel.channels.map(
                                                (item, itemIndex) => (
                                                    <div
                                                        key={itemIndex}
                                                        className="text-[hsl(var(--grey))] text-sm py-2 px-3 bg-gray-50 rounded-xl border border-border hover:border-secondary/30 hover:bg-secondary/5 transition-all duration-200"
                                                    >
                                                        {item}
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                    </div>

                    {/* Payment CTA */}
                    <div className="mt-16 text-center bg-white rounded-3xl p-12 shadow-lg border border-border">
                        <h3 className="text-2xl font-bold text-primary mb-4">
                            Need Help with Payments?
                        </h3>
                        <p className="text-[hsl(var(--grey))] mb-6 max-w-2xl mx-auto">
                            Our payment support team is available 24/7 to assist
                            you with any payment-related queries
                        </p>
                        <Button className="bg-primary hover:bg-secondary text-primary-foreground px-8 py-6 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
                            Contact Payment Support
                        </Button>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center gap-2 bg-[hsl(var(--red))]/10 text-[hsl(var(--red))] rounded-full px-4 py-2 text-sm font-semibold mb-6">
                            <Mail className="w-4 h-4" />
                            Get in Touch
                        </div>
                        <h2 className="text-4xl lg:text-6xl font-bold text-primary mb-6 text-balance">
                            We're Here to Help
                        </h2>
                        <p className="text-xl text-[hsl(var(--grey))] max-w-3xl mx-auto text-balance">
                            Have questions? Our team is ready to assist you with
                            any inquiries about Rammis E-School Management
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
                        {/* Contact Information */}
                        <div className="space-y-8">
                            <Card className="border-0 rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-gray-50">
                                <CardContent className="p-8">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center flex-shrink-0">
                                            <MapPin className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-primary text-lg mb-2">
                                                Visit Us
                                            </h3>
                                            <p className="text-[hsl(var(--grey))] leading-relaxed">
                                                Rammis Towers, Right Side
                                                <br />
                                                Main Branch Location
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-0 rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-gray-50">
                                <CardContent className="p-8">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-secondary to-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                                            <Mail className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-primary text-lg mb-2">
                                                Email Us
                                            </h3>
                                            <a
                                                href="mailto:contactcenter@rammisbank.com"
                                                className="text-secondary hover:text-primary transition-colors"
                                            >
                                                contactcenter@rammisbank.com
                                            </a>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-0 rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-gray-50">
                                <CardContent className="p-8">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-[hsl(var(--olive))] to-secondary rounded-2xl flex items-center justify-center flex-shrink-0">
                                            <Phone className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-primary text-lg mb-2">
                                                Call Us
                                            </h3>
                                            <p className="text-[hsl(var(--grey))]">
                                                <a
                                                    href="tel:0115571324"
                                                    className="hover:text-secondary transition-colors"
                                                >
                                                    0115-57-13-24
                                                </a>
                                                <br />
                                                Available 24/7 for support
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Contact Form / Social */}
                        <div className="space-y-8">
                            <Card className="border-0 rounded-3xl shadow-lg bg-gradient-to-br from-primary to-secondary text-white overflow-hidden relative">
                                {/* Background Pattern */}
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                                </div>

                                <CardContent className="p-8 relative">
                                    <h3 className="text-2xl font-bold mb-4">
                                        Connect With Us
                                    </h3>
                                    <p className="text-blue-100 mb-6 leading-relaxed">
                                        Follow us on social media for the latest
                                        updates, tips, and educational insights
                                    </p>

                                    <div className="flex flex-wrap gap-3 mb-8">
                                        {[
                                            "Facebook",
                                            "Twitter",
                                            "LinkedIn",
                                            "Instagram",
                                            "YouTube",
                                            "WhatsApp",
                                            "Telegram",
                                        ].map((social, index) => (
                                            <button
                                                key={index}
                                                className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 border border-white/30"
                                            >
                                                {social}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-3 h-12 bg-[hsl(var(--olive))] rounded-full"></div>
                                            <div>
                                                <p className="font-semibold text-lg">
                                                    Quick Support Line
                                                </p>
                                                <p className="text-blue-100 text-sm">
                                                    Call C.8880 for immediate
                                                    assistance
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-0 rounded-3xl shadow-lg bg-gradient-to-br from-[hsl(var(--olive))]/10 to-[hsl(var(--olive))]/5">
                                <CardContent className="p-8">
                                    <h3 className="text-xl font-bold text-primary mb-4">
                                        Office Hours
                                    </h3>
                                    <div className="space-y-3 text-[hsl(var(--grey))]">
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                            <span>Monday - Friday</span>
                                            <span className="font-semibold text-primary">
                                                8:00 AM - 6:00 PM
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-border">
                                            <span>Saturday</span>
                                            <span className="font-semibold text-primary">
                                                9:00 AM - 2:00 PM
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center py-2">
                                            <span>Sunday</span>
                                            <span className="font-semibold text-[hsl(var(--red))]">
                                                Closed
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gradient-to-r from-primary via-primary to-secondary text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-3">
                            <ApplicationLogo className="h-10 w-auto text-white" />
                            <div className="flex flex-col">
                                <span className="font-bold text-white text-lg">
                                    Rammis Bank
                                </span>
                                <span className="text-blue-200 text-xs">
                                    E-School Management
                                </span>
                            </div>
                        </div>

                        <div className="text-center md:text-right">
                            <p className="text-blue-100 text-sm">
                                Copyright © {new Date().getFullYear()} Property
                                of Rammis Bank. All rights reserved
                            </p>
                            <p className="text-blue-200 text-xs mt-1">
                                Empowering {stats?.active_schools || "0"}{" "}
                                Schools & {stats?.students_enrolled || "0"}{" "}
                                Students
                            </p>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
