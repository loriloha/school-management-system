import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Award, Users, TrendingUp, BookOpen } from "lucide-react";

export default function GradesIndex({ children }) {
    const getGradeColor = (grade) => {
        if (grade >= 90) return "text-green-600";
        if (grade >= 80) return "text-blue-600";
        if (grade >= 70) return "text-yellow-600";
        return "text-red-600";
    };

    const getGradeBadge = (grade) => {
        if (grade >= 90) return "bg-green-100 text-green-800";
        if (grade >= 80) return "bg-blue-100 text-blue-800";
        if (grade >= 70) return "bg-yellow-100 text-yellow-800";
        return "bg-red-100 text-red-800";
    };

    // Safe data access helpers
    const getChildName = (child) => {
        if (!child.user) return "Unknown Student";
        return (
            `${child.user.first_name || ""} ${
                child.user.last_name || ""
            }`.trim() || "Unknown Student"
        );
    };

    const getChildInitials = (child) => {
        if (!child.user) return "??";
        const first = child.user.first_name?.[0] || "?";
        const last = child.user.last_name?.[0] || "?";
        return first + last;
    };

    // Get profile image URL or show placeholder
    const getProfileImage = (child) => {
        if (child.user?.profile_img) {
            return `/storage/${child.user.profile_img}`;
        }
        return null;
    };

    // Get class name with section
    const getClassName = (child) => {
        if (!child.class) return "No class assigned";
        if (typeof child.class === "string") {
            return child.class;
        }
        if (child.class.section) {
            return `${child.class.name} - ${child.class.section}`;
        }
        return child.class.name;
    };

    const calculateAverageGrade = (child) => {
        if (!child.grades || child.grades.length === 0) return null;

        const total = child.grades.reduce(
            (sum, grade) => sum + (grade.mark || 0),
            0
        );
        return total / child.grades.length;
    };

    // Calculate overall statistics
    const calculateOverallStats = () => {
        if (!children || children.length === 0) {
            return {
                averageGrade: 0,
                totalExams: 0,
                totalSubjects: 0,
                overallGrade: "N/A",
            };
        }

        const allGrades = children.flatMap((child) => child.grades || []);
        const averageGrade =
            allGrades.length > 0
                ? allGrades.reduce((sum, grade) => sum + (grade.mark || 0), 0) /
                  allGrades.length
                : 0;

        const totalExams = allGrades.length;
        const uniqueSubjects = new Set(
            allGrades.map((grade) => grade.subject?.name).filter(Boolean)
        ).size;

        const getOverallGradeLetter = (avg) => {
            if (avg >= 90) return "A";
            if (avg >= 80) return "B";
            if (avg >= 70) return "C";
            if (avg >= 60) return "D";
            return "F";
        };

        return {
            averageGrade: Math.round(averageGrade),
            totalExams,
            totalSubjects: uniqueSubjects,
            overallGrade: getOverallGradeLetter(averageGrade),
        };
    };

    const overallStats = calculateOverallStats();

    return (
        <GuardianLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Children Grades
                </h2>
            }
        >
            <Head title="Children Grades" />

            <div className="space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-[#1D437F] to-[#469FC9] border-0">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white">
                                    Academic Performance
                                </h1>
                                <p className="text-white/80 mt-2">
                                    Track your children's academic progress and
                                    grades
                                </p>
                            </div>
                            <Award className="h-12 w-12 text-white opacity-80" />
                        </div>
                    </CardContent>
                </Card>

                {/* Children Grades Overview */}
                <div className="grid grid-cols-1 gap-6">
                    {children &&
                        children.map((child) => {
                            const averageGrade = calculateAverageGrade(child);

                            return (
                                <Card
                                    key={child.id}
                                    className="hover:shadow-lg transition-shadow"
                                >
                                    <CardContent className="p-6">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center space-x-4">
                                                {/* Profile Image */}
                                                {getProfileImage(child) ? (
                                                    <img
                                                        src={getProfileImage(
                                                            child
                                                        )}
                                                        alt={getChildName(
                                                            child
                                                        )}
                                                        className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                                                    />
                                                ) : (
                                                    <div className="w-16 h-16 bg-gradient-to-r from-[#1D437F] to-[#469FC9] rounded-full flex items-center justify-center text-white text-lg font-bold">
                                                        {getChildInitials(
                                                            child
                                                        )}
                                                    </div>
                                                )}
                                                <div>
                                                    <h3 className="text-xl font-semibold">
                                                        {getChildName(child)}
                                                    </h3>
                                                    <p className="text-muted-foreground">
                                                        {getClassName(child)} •
                                                        Grade{" "}
                                                        {child.grade_level ||
                                                            "N/A"}
                                                    </p>
                                                </div>
                                            </div>
                                            {averageGrade && (
                                                <div className="text-right">
                                                    <div
                                                        className={`text-3xl font-bold ${getGradeColor(
                                                            averageGrade
                                                        )}`}
                                                    >
                                                        {averageGrade.toFixed(
                                                            1
                                                        )}
                                                        %
                                                    </div>
                                                    <Badge
                                                        className={getGradeBadge(
                                                            averageGrade
                                                        )}
                                                    >
                                                        Average Grade
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>

                                        {/* Recent Grades */}
                                        <div className="mb-6">
                                            <h4 className="font-semibold mb-3">
                                                Recent Grades
                                            </h4>
                                            {child.grades &&
                                            child.grades.length > 0 ? (
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                    {child.grades
                                                        .slice(0, 4)
                                                        .map((grade) => (
                                                            <div
                                                                key={grade.id}
                                                                className="border rounded-lg p-3"
                                                            >
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <span className="font-medium">
                                                                        {grade
                                                                            .subject
                                                                            ?.name ||
                                                                            "Unknown Subject"}
                                                                    </span>
                                                                    <Badge
                                                                        variant="outline"
                                                                        className={getGradeBadge(
                                                                            grade.mark
                                                                        )}
                                                                    >
                                                                        {grade.grade_letter ||
                                                                            "N/A"}
                                                                    </Badge>
                                                                </div>
                                                                <div className="flex justify-between items-center">
                                                                    <span className="text-sm text-muted-foreground">
                                                                        {grade
                                                                            .exam
                                                                            ?.name ||
                                                                            "Assignment"}
                                                                    </span>
                                                                    <span
                                                                        className={`font-semibold ${getGradeColor(
                                                                            grade.mark
                                                                        )}`}
                                                                    >
                                                                        {
                                                                            grade.mark
                                                                        }
                                                                        %
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-4 text-muted-foreground">
                                                    <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                    <p>
                                                        No grades recorded yet
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Subject Averages */}
                                        {child.subject_averages &&
                                            child.subject_averages.length >
                                                0 && (
                                                <div className="mb-6">
                                                    <h4 className="font-semibold mb-3">
                                                        Subject Averages
                                                    </h4>
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                        {child.subject_averages
                                                            .slice(0, 4)
                                                            .map((subject) => (
                                                                <div
                                                                    key={
                                                                        subject.id
                                                                    }
                                                                    className="text-center p-3 border rounded-lg"
                                                                >
                                                                    <div className="text-sm font-medium text-muted-foreground mb-1">
                                                                        {
                                                                            subject.name
                                                                        }
                                                                    </div>
                                                                    <div
                                                                        className={`text-lg font-bold ${getGradeColor(
                                                                            subject.average
                                                                        )}`}
                                                                    >
                                                                        {
                                                                            subject.average
                                                                        }
                                                                        %
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {
                                                                            subject.grade_letter
                                                                        }
                                                                    </div>
                                                                </div>
                                                            ))}
                                                    </div>
                                                </div>
                                            )}

                                        {/* Action Buttons */}
                                        <div className="flex justify-between items-center">
                                            <div className="flex space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route(
                                                            "guardian.grades.student",
                                                            {
                                                                student:
                                                                    child.id,
                                                            }
                                                        )}
                                                    >
                                                        View All Grades
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={route(
                                                            "guardian.children.show",
                                                            {
                                                                student:
                                                                    child.id,
                                                            }
                                                        )}
                                                    >
                                                        View Profile
                                                    </Link>
                                                </Button>
                                            </div>
                                            {child.grades &&
                                                child.grades.length > 0 && (
                                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                                        <TrendingUp className="h-4 w-4 text-green-600" />
                                                        <span>
                                                            Performance tracking
                                                        </span>
                                                    </div>
                                                )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                </div>

                {/* Performance Summary */}
                {children && children.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Overall Performance Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {overallStats.averageGrade}%
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Average Grade
                                    </p>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {overallStats.totalExams}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Exams Completed
                                    </p>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-yellow-600">
                                        {overallStats.totalSubjects}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Subjects
                                    </p>
                                </div>
                                <div className="text-center p-4 border rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600">
                                        {overallStats.overallGrade}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Overall Grade
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Empty State */}
                {(!children || children.length === 0) && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                                No Children Found
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                There are no children registered under your
                                account yet.
                            </p>
                            <Button asChild>
                                <Link href={route("guardian.dashboard")}>
                                    Back to Dashboard
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </GuardianLayout>
    );
}
