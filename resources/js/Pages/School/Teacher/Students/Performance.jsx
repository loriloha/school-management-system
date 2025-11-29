import TeacherLayout from "@/Layouts/TeacherLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Badge } from "@/Components/UI/badge";
import { Button } from "@/Components/UI/button";
import {
    BarChart3,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Minus,
    BookOpen,
} from "lucide-react";

export default function StudentPerformance({ student, performance }) {
    const getGradeColor = (grade) => {
        if (!grade) return "text-gray-600";
        if (grade >= 90) return "text-green-600";
        if (grade >= 80) return "text-blue-600";
        if (grade >= 70) return "text-yellow-600";
        if (grade >= 60) return "text-orange-600";
        return "text-red-600";
    };

    const getTrendIcon = (current, previous) => {
        if (!current || !previous)
            return <Minus className="h-4 w-4 text-gray-600" />;
        if (current > previous)
            return <TrendingUp className="h-4 w-4 text-green-600" />;
        if (current < previous)
            return <TrendingDown className="h-4 w-4 text-red-600" />;
        return <Minus className="h-4 w-4 text-gray-600" />;
    };

    const calculateOverallAverage = () => {
        if (!performance || performance.length === 0) return 0;
        const validGrades = performance.filter(
            (p) => p.average && p.average > 0
        );
        if (validGrades.length === 0) return 0;
        const total = validGrades.reduce(
            (sum, subject) => sum + subject.average,
            0
        );
        return total / validGrades.length;
    };

    const overallAverage = calculateOverallAverage();

    return (
        <TeacherLayout
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link
                                href={route(
                                    "teacher.students.show",
                                    student.id
                                )}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Profile
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-foreground leading-tight">
                                Academic Performance - {student.name}
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {student.class} • View grades and academic
                                progress
                            </p>
                        </div>
                    </div>
                    <Badge
                        variant="outline"
                        className={getGradeColor(overallAverage)}
                    >
                        Overall Average: {overallAverage.toFixed(1)}%
                    </Badge>
                </div>
            }
        >
            <Head title={`Performance - ${student.name}`} />

            {/* Overall Performance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-card border-border">
                    <CardContent className="p-4 text-center">
                        <div
                            className={`text-2xl font-bold ${getGradeColor(
                                overallAverage
                            )}`}
                        >
                            {overallAverage.toFixed(1)}%
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Overall Average
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-foreground">
                            {performance?.length || 0}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Subjects
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">
                            {performance?.filter((p) => p.average >= 80)
                                .length || 0}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Strong Subjects
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-card border-border">
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-red-600">
                            {performance?.filter((p) => p.average < 70)
                                .length || 0}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Needs Improvement
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Subject-wise Performance */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="w-5 h-5" />
                        Subject Performance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {performance && performance.length > 0 ? (
                        <div className="space-y-6">
                            {performance.map((subject, index) => (
                                <div
                                    key={index}
                                    className="border border-border rounded-lg p-4"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                <BookOpen className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-foreground">
                                                    {subject.name}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    Teacher:{" "}
                                                    {subject.teacher ||
                                                        "Not assigned"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div
                                                className={`text-2xl font-bold ${getGradeColor(
                                                    subject.average
                                                )}`}
                                            >
                                                {subject.average || 0}%
                                            </div>
                                            <div className="flex items-center justify-end space-x-1 text-sm">
                                                {getTrendIcon(
                                                    subject.average,
                                                    subject.previous_average
                                                )}
                                                <span className="text-muted-foreground">
                                                    {subject.previous_average ||
                                                        0}
                                                    % last term
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Assignment Breakdown */}
                                    {subject.assignments &&
                                        subject.assignments.length > 0 && (
                                            <div className="space-y-2">
                                                <h4 className="text-sm font-medium text-foreground">
                                                    Recent Assignments:
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                                    {subject.assignments.map(
                                                        (assignment, idx) => (
                                                            <div
                                                                key={idx}
                                                                className="border border-border rounded p-2 text-sm"
                                                            >
                                                                <div className="flex justify-between items-center">
                                                                    <span className="font-medium truncate">
                                                                        {
                                                                            assignment.title
                                                                        }
                                                                    </span>
                                                                    <Badge
                                                                        variant="outline"
                                                                        className={`text-xs ${getGradeColor(
                                                                            assignment.grade
                                                                        )}`}
                                                                    >
                                                                        {
                                                                            assignment.grade
                                                                        }
                                                                        %
                                                                    </Badge>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground mt-1">
                                                                    Due:{" "}
                                                                    {new Date(
                                                                        assignment.due_date
                                                                    ).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                    {/* Progress Bar */}
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm text-muted-foreground mb-1">
                                            <span>Progress</span>
                                            <span>{subject.average || 0}%</span>
                                        </div>
                                        <div className="w-full bg-muted rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full ${
                                                    (subject.average || 0) >= 90
                                                        ? "bg-green-500"
                                                        : (subject.average ||
                                                              0) >= 80
                                                        ? "bg-blue-500"
                                                        : (subject.average ||
                                                              0) >= 70
                                                        ? "bg-yellow-500"
                                                        : (subject.average ||
                                                              0) >= 60
                                                        ? "bg-orange-500"
                                                        : "bg-red-500"
                                                }`}
                                                style={{
                                                    width: `${
                                                        subject.average || 0
                                                    }%`,
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium text-foreground mb-2">
                                No performance data available
                            </h3>
                            <p className="text-muted-foreground">
                                Performance data will appear here once
                                assignments and grades are recorded.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Additional Performance Insights */}
            {performance && performance.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    {/* Strongest Subjects */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-green-600">
                                Strongest Subjects
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {performance
                                .filter((p) => p.average >= 80)
                                .sort((a, b) => b.average - a.average)
                                .map((subject, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center py-2 border-b border-border last:border-b-0"
                                    >
                                        <span className="font-medium">
                                            {subject.name}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="bg-green-100 text-green-800"
                                        >
                                            {subject.average}%
                                        </Badge>
                                    </div>
                                ))}
                            {performance.filter((p) => p.average >= 80)
                                .length === 0 && (
                                <p className="text-muted-foreground text-center py-4">
                                    No subjects with A grade yet
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Needs Improvement */}
                    <Card className="bg-card border-border">
                        <CardHeader>
                            <CardTitle className="text-red-600">
                                Needs Improvement
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {performance
                                .filter((p) => p.average < 70)
                                .sort((a, b) => a.average - b.average)
                                .map((subject, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center py-2 border-b border-border last:border-b-0"
                                    >
                                        <span className="font-medium">
                                            {subject.name}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="bg-red-100 text-red-800"
                                        >
                                            {subject.average}%
                                        </Badge>
                                    </div>
                                ))}
                            {performance.filter((p) => p.average < 70)
                                .length === 0 && (
                                <p className="text-muted-foreground text-center py-4">
                                    All subjects are performing well
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </TeacherLayout>
    );
}
