import GuardianLayout from "@/Layouts/GuardianLayout";
import { Head, Link } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import {
    Award,
    ArrowLeft,
    BookOpen,
    TrendingUp,
    TrendingDown,
} from "lucide-react";

export default function GradesStudent({
    child,
    grades,
    assignmentGrades,
    subjectAverages,
    overallAverage,
}) {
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

    // Safe data access helper
    const getChildName = () => {
        if (!child.user) return "Student";
        return child.user.first_name || "Student";
    };

    // Safe subject name access
    const getSubjectName = (subject) => {
        if (!subject) return "Unknown Subject";
        return subject.name || "Unknown Subject";
    };

    // Safe exam name access
    const getExamName = (exam) => {
        if (!exam) return "Unknown Exam";
        return exam.name || "Unknown Exam";
    };

    return (
        <GuardianLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={route("guardian.grades.index")}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to All Grades
                            </Link>
                        </Button>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                {getChildName()}'s Academic Performance
                            </h2>
                            <p className="text-sm text-gray-600">
                                {child.class?.name} • Detailed grade breakdown
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div
                            className={`text-2xl font-bold ${getGradeColor(
                                overallAverage
                            )}`}
                        >
                            {overallAverage}%
                        </div>
                        <Badge className={getGradeBadge(overallAverage)}>
                            Overall Average
                        </Badge>
                    </div>
                </div>
            }
        >
            <Head title={`${getChildName()}'s Grades`} />

            <div className="space-y-6">
                {/* Subject Averages */}
                {subjectAverages && subjectAverages.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Subject Averages</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {subjectAverages.map((subject) => (
                                    <div
                                        key={subject.id}
                                        className="text-center p-4 border rounded-lg"
                                    >
                                        <div className="text-sm font-medium text-muted-foreground mb-2">
                                            {subject.name}
                                        </div>
                                        <div
                                            className={`text-2xl font-bold ${getGradeColor(
                                                subject.average
                                            )}`}
                                        >
                                            {subject.average}%
                                        </div>
                                        <div className="text-sm text-muted-foreground mt-1">
                                            {subject.grade_letter}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            {subject.count}{" "}
                                            {subject.count === 1
                                                ? "grade"
                                                : "grades"}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Exam Grades */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Award className="h-5 w-5" />
                            Exam Grades
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {grades && grades.data && grades.data.length > 0 ? (
                            <div className="space-y-4">
                                {grades.data.map((grade) => (
                                    <div
                                        key={grade.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-4 flex-1">
                                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                                <Award className="h-6 w-6" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <p className="font-semibold">
                                                        {getSubjectName(
                                                            grade.subject
                                                        )}
                                                    </p>
                                                    <Badge
                                                        variant="outline"
                                                        className={getGradeBadge(
                                                            grade.mark
                                                        )}
                                                    >
                                                        {grade.grade_letter}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {getExamName(grade.exam)} •{" "}
                                                    {grade.date}
                                                </p>
                                                {grade.comment && (
                                                    <p className="text-sm text-muted-foreground mt-1">
                                                        {grade.comment}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div
                                                className={`text-xl font-bold ${getGradeColor(
                                                    grade.mark
                                                )}`}
                                            >
                                                {grade.mark}%
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                out of {grade.total_marks}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Award className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p>No exam grades recorded yet</p>
                            </div>
                        )}

                        {/* Pagination */}
                        {grades && grades.links && grades.links.length > 3 && (
                            <div className="flex justify-center mt-6">
                                <div className="flex space-x-1">
                                    {grades.links.map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={
                                                link.active
                                                    ? "default"
                                                    : "outline"
                                            }
                                            size="sm"
                                            disabled={!link.url}
                                            asChild={!!link.url}
                                        >
                                            {link.url ? (
                                                <Link
                                                    href={link.url}
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            )}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Assignment Grades */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            Assignment Grades
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {assignmentGrades && assignmentGrades.length > 0 ? (
                            <div className="space-y-4">
                                {assignmentGrades.map((assignment) => (
                                    <div
                                        key={assignment.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center space-x-4 flex-1">
                                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                                <BookOpen className="h-6 w-6" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <p className="font-semibold">
                                                        {assignment.name}
                                                    </p>
                                                    <Badge
                                                        variant="outline"
                                                        className={getGradeBadge(
                                                            assignment.mark
                                                        )}
                                                    >
                                                        {
                                                            assignment.grade_letter
                                                        }
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {getSubjectName(
                                                        assignment.subject
                                                    )}{" "}
                                                    • {assignment.date}
                                                </p>
                                                {assignment.feedback && (
                                                    <p className="text-sm text-muted-foreground mt-1">
                                                        {assignment.feedback}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div
                                                className={`text-xl font-bold ${getGradeColor(
                                                    assignment.mark
                                                )}`}
                                            >
                                                {assignment.mark}%
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                out of {assignment.total_marks}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p>No assignment grades recorded yet</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </GuardianLayout>
    );
}
