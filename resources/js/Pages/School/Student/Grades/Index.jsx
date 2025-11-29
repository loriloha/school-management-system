import StudentLayout from "@/Layouts/StudentLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/UI/card";
import { Button } from "@/Components/UI/button";
import { Badge } from "@/Components/UI/badge";
import { Progress } from "@/Components/UI/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/UI/tabs";
import {
    Award,
    TrendingUp,
    BookOpen,
    BarChart3,
    FileText,
    Calendar,
} from "lucide-react";

export default function GradesIndex({
    grades,
    exams,
    subjectAverages,
    assignmentGrades,
}) {
    const getGradeColor = (grade) => {
        if (grade >= 90) return "text-green-600 bg-green-100 border-green-200";
        if (grade >= 80) return "text-blue-600 bg-blue-100 border-blue-200";
        if (grade >= 70)
            return "text-yellow-600 bg-yellow-100 border-yellow-200";
        if (grade >= 60)
            return "text-orange-600 bg-orange-100 border-orange-200";
        return "text-red-600 bg-red-100 border-red-200";
    };

    const getGradeLetter = (grade) => {
        if (grade >= 90) return "A";
        if (grade >= 80) return "B";
        if (grade >= 70) return "C";
        if (grade >= 60) return "D";
        return "F";
    };

    const calculateOverallAverage = () => {
        if (!subjectAverages || subjectAverages.length === 0) return 0;
        const total = subjectAverages.reduce(
            (sum, subject) => sum + subject.average,
            0
        );
        return total / subjectAverages.length;
    };

    const overallAverage = calculateOverallAverage();

    // Safe data access
    const safeAssignmentGrades = assignmentGrades || [];
    const safeSubjectAverages = subjectAverages || [];
    const safeExams = exams || [];
    const safeGrades = grades || {};

    return (
        <StudentLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Grades & Performance
                </h2>
            }
        >
            <Head title="Grades" />

            <div className="space-y-6">
                {/* Overall Performance */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-blue-600">
                                        Overall Average
                                    </p>
                                    <p className="text-2xl font-bold text-blue-900">
                                        {overallAverage.toFixed(1)}%
                                    </p>
                                    <p className="text-sm text-blue-700">
                                        Grade: {getGradeLetter(overallAverage)}
                                    </p>
                                </div>
                                <TrendingUp className="h-8 w-8 text-blue-600" />
                            </div>
                            <Progress
                                value={overallAverage}
                                className="mt-2 bg-blue-200"
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Total Subjects
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {safeSubjectAverages.length}
                                    </p>
                                </div>
                                <BookOpen className="h-8 w-8 text-gray-600" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Exams Taken
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {safeExams.length}
                                    </p>
                                </div>
                                <Award className="h-8 w-8 text-gray-600" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Assignments Graded
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {safeAssignmentGrades.length}
                                    </p>
                                </div>
                                <FileText className="h-8 w-8 text-gray-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="subjects" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="subjects">
                            Subject Averages
                        </TabsTrigger>
                        <TabsTrigger value="exams">Exam Results</TabsTrigger>
                        <TabsTrigger value="assignments">
                            Assignment Grades
                        </TabsTrigger>
                    </TabsList>

                    {/* Subject Averages Tab */}
                    <TabsContent value="subjects">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    Subject Averages
                                </CardTitle>
                                <CardDescription>
                                    Your average performance across all subjects
                                    (including exams and assignments)
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {safeSubjectAverages.length > 0 ? (
                                    <div className="space-y-4">
                                        {safeSubjectAverages.map((subject) => (
                                            <div
                                                key={subject.id}
                                                className="flex items-center justify-between"
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="font-medium">
                                                            {subject.name}
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm text-gray-600">
                                                                {subject.average.toFixed(
                                                                    1
                                                                )}
                                                                %
                                                            </span>
                                                            <Badge
                                                                variant="outline"
                                                                className="text-xs"
                                                            >
                                                                {subject.count}{" "}
                                                                {subject.count ===
                                                                1
                                                                    ? "grade"
                                                                    : "grades"}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <Progress
                                                        value={subject.average}
                                                        className={`h-2 ${
                                                            subject.average >=
                                                            90
                                                                ? "bg-green-200"
                                                                : subject.average >=
                                                                  80
                                                                ? "bg-blue-200"
                                                                : subject.average >=
                                                                  70
                                                                ? "bg-yellow-200"
                                                                : subject.average >=
                                                                  60
                                                                ? "bg-orange-200"
                                                                : "bg-red-200"
                                                        }`}
                                                    />
                                                </div>
                                                <Badge
                                                    variant="outline"
                                                    className={`ml-4 ${getGradeColor(
                                                        subject.average
                                                    )}`}
                                                >
                                                    {getGradeLetter(
                                                        subject.average
                                                    )}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>No grade data available</p>
                                        <p className="text-sm mt-2">
                                            Your subject averages will appear
                                            here once you have graded exams or
                                            assignments.
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Exam Results Tab */}
                    <TabsContent value="exams">
                        <Card>
                            <CardHeader>
                                <CardTitle>Exam Results</CardTitle>
                                <CardDescription>
                                    Your performance in recent examinations
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {safeExams.length > 0 ? (
                                    <div className="space-y-4">
                                        {safeExams.slice(0, 5).map((exam) => {
                                            const examGrades =
                                                safeGrades[exam.id] || [];
                                            const examAverage =
                                                examGrades.length > 0
                                                    ? examGrades.reduce(
                                                          (sum, grade) =>
                                                              sum + grade.mark,
                                                          0
                                                      ) / examGrades.length
                                                    : 0;

                                            return (
                                                <div
                                                    key={exam.id}
                                                    className="border rounded-lg p-4"
                                                >
                                                    <div className="flex items-center justify-between mb-3">
                                                        <h4 className="font-semibold">
                                                            {exam.name}
                                                        </h4>
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="outline">
                                                                {new Date(
                                                                    exam.date
                                                                ).toLocaleDateString()}
                                                            </Badge>
                                                            {examAverage >
                                                                0 && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className={getGradeColor(
                                                                        examAverage
                                                                    )}
                                                                >
                                                                    Avg:{" "}
                                                                    {examAverage.toFixed(
                                                                        1
                                                                    )}
                                                                    %
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {examGrades.map(
                                                            (grade) => (
                                                                <div
                                                                    key={
                                                                        grade.id
                                                                    }
                                                                    className="flex items-center justify-between text-sm"
                                                                >
                                                                    <span>
                                                                        {grade
                                                                            .subject
                                                                            ?.name ||
                                                                            "Unknown Subject"}
                                                                    </span>
                                                                    <div className="flex items-center gap-2">
                                                                        <span>
                                                                            {grade.mark?.toFixed(
                                                                                1
                                                                            ) ||
                                                                                "0"}
                                                                            %
                                                                        </span>
                                                                        <Badge
                                                                            variant="outline"
                                                                            className={getGradeColor(
                                                                                grade.mark ||
                                                                                    0
                                                                            )}
                                                                        >
                                                                            {grade.grade_letter ||
                                                                                "N/A"}
                                                                        </Badge>
                                                                    </div>
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>No exam results available</p>
                                        <p className="text-sm mt-2">
                                            Your exam results will appear here
                                            once exams are conducted and graded.
                                        </p>
                                    </div>
                                )}
                                {safeExams.length > 5 && (
                                    <Button
                                        variant="outline"
                                        className="w-full mt-4"
                                    >
                                        View All Exams
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Assignment Grades Tab */}
                    <TabsContent value="assignments">
                        <Card>
                            <CardHeader>
                                <CardTitle>Assignment Grades</CardTitle>
                                <CardDescription>
                                    Your graded assignments across all subjects
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {safeAssignmentGrades.length > 0 ? (
                                    <div className="space-y-4">
                                        {safeAssignmentGrades.map(
                                            (assignment) => (
                                                <div
                                                    key={assignment.id}
                                                    className="border rounded-lg p-4"
                                                >
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div>
                                                            <h4 className="font-semibold">
                                                                {
                                                                    assignment.name
                                                                }
                                                            </h4>
                                                            <p className="text-sm text-gray-600">
                                                                {assignment
                                                                    .subject
                                                                    ?.name ||
                                                                    "No Subject"}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="outline">
                                                                <Calendar className="w-3 h-3 mr-1" />
                                                                {assignment.date
                                                                    ? new Date(
                                                                          assignment.date
                                                                      ).toLocaleDateString()
                                                                    : "No date"}
                                                            </Badge>
                                                            <Badge
                                                                variant="secondary"
                                                                className={getGradeColor(
                                                                    assignment.percentage ||
                                                                        0
                                                                )}
                                                            >
                                                                {assignment.percentage ||
                                                                    0}
                                                                %
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-sm text-gray-600">
                                                            Score:{" "}
                                                            {assignment.mark ||
                                                                0}{" "}
                                                            /{" "}
                                                            {assignment.total_marks ||
                                                                0}
                                                        </div>
                                                        <Badge
                                                            variant="outline"
                                                            className={getGradeColor(
                                                                assignment.percentage ||
                                                                    0
                                                            )}
                                                        >
                                                            Grade:{" "}
                                                            {assignment.grade_letter ||
                                                                "N/A"}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>No graded assignments yet</p>
                                        <p className="text-sm mt-2">
                                            Your assignment grades will appear
                                            here once they are graded by your
                                            teacher.
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </StudentLayout>
    );
}
