import { Head, router } from '@inertiajs/react';
import SchoolAdminLayout from '@/Layouts/SchoolAdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import {
    ArrowLeft,
    BookOpen,
    Library,
    Users,
    Edit,
    User,
    Mail,
    Briefcase,
} from 'lucide-react';

export default function Show({ subject }) {
    const handleEdit = () => {
        router.get(route("school-admin.subjects.edit", subject.id));
    };

    const handleBack = () => {
        router.get(route("school-admin.academics.index"));
    };

    // Helper function to get teacher's full name
    const getTeacherFullName = (teacher) => {
        if (!teacher) return 'No teacher assigned';
        if (teacher.user) {
            return `${teacher.user.first_name || ''} ${teacher.user.last_name || ''}`.trim();
        }
        return 'Teacher name not available';
    };

    // Helper function to get teacher's email
    const getTeacherEmail = (teacher) => {
        if (!teacher) return '';
        return teacher.user?.email || '';
    };

    // Helper function to get proficiency level badge color
    const getProficiencyBadge = (level) => {
        const colors = {
            beginner: 'bg-blue-100 text-blue-800',
            intermediate: 'bg-green-100 text-green-800',
            advanced: 'bg-yellow-100 text-yellow-800',
            expert: 'bg-purple-100 text-purple-800',
        };
        return colors[level] || 'bg-gray-100 text-gray-800';
    };

    // Helper function to get subject teacher for a class
    const getSubjectTeacher = (classItem) => {
        // Use class_subject_teachers relationship which filters by subject_id
        if (classItem.class_subject_teachers && classItem.class_subject_teachers.length > 0) {
            return classItem.class_subject_teachers[0];
        }
        
        return null;
    };

    // Safely get counts
    const classesCount =
        subject.classes_count || (subject.classes ? subject.classes.length : 0);
    const teachersCount =
        subject.teachers_count ||
        (subject.teachers ? subject.teachers.length : 0);

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" onClick={handleBack}>
                            <ArrowLeft className="w-5 h-5 mr-2" />
                            Back
                        </Button>
                        <h2 className="text-2xl font-bold">Subject Details</h2>
                    </div>
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleEdit}
                        >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Subject - ${subject.name}`} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Subject Information Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Library className="w-5 h-5" />
                            <span>Subject Information</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">
                                    Subject Name
                                </label>
                                <p className="text-lg font-semibold">
                                    {subject.name}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">
                                    Subject Code
                                </label>
                                <div className="flex items-center space-x-2">
                                    {subject.code ? (
                                        <Badge
                                            variant="secondary"
                                            className="text-sm"
                                        >
                                            {subject.code}
                                        </Badge>
                                    ) : (
                                        <span className="text-muted-foreground">
                                            No code assigned
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {subject.description && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">
                                    Description
                                </label>
                                <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-md">
                                    {subject.description}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center space-x-2 text-lg">
                                <BookOpen className="w-5 h-5" />
                                <span>Classes</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">
                                        {classesCount}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Total classes
                                    </p>
                                </div>
                                <BookOpen className="w-8 h-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center space-x-2 text-lg">
                                <Users className="w-5 h-5" />
                                <span>Teachers</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-2xl font-bold">
                                        {teachersCount}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Qualified teachers
                                    </p>
                                </div>
                                <Users className="w-8 h-8 text-muted-foreground" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Teachers List - Qualified Teachers for this Subject */}
                {subject.teachers && subject.teachers.length > 0 ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Users className="w-5 h-5" />
                                <span>Qualified Teachers</span>
                                <Badge variant="secondary">{subject.teachers.length}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {subject.teachers.map((teacher) => (
                                    <div
                                        key={teacher.id}
                                        className="flex items-start space-x-3 p-4 border rounded-lg"
                                    >
                                        <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center space-x-2 mb-1">
                                                <p className="font-semibold text-sm truncate">
                                                    {getTeacherFullName(teacher)}
                                                </p>
                                                <Badge 
                                                    variant="outline" 
                                                    className={`text-xs ${getProficiencyBadge(teacher.pivot?.proficiency_level)}`}
                                                >
                                                    {teacher.pivot?.proficiency_level || 'Intermediate'}
                                                </Badge>
                                            </div>
                                            <div className="space-y-1 text-xs text-muted-foreground">
                                                <div className="flex items-center space-x-1">
                                                    <Mail className="w-3 h-3" />
                                                    <span className="truncate">{getTeacherEmail(teacher)}</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <Briefcase className="w-3 h-3" />
                                                    <span>
                                                        {teacher.pivot?.years_experience || 0} years experience
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center py-8">
                                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium mb-2">No Teachers Assigned</h3>
                                <p className="text-muted-foreground mb-4">
                                    No teachers are currently qualified to teach this subject.
                                </p>
                                <Button onClick={handleEdit}>
                                    <Users className="w-4 h-4 mr-2" />
                                    Assign Teachers
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Classes List - Classes that have this subject assigned */}
                {subject.classes && subject.classes.length > 0 ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <BookOpen className="w-5 h-5" />
                                <span>Classes Teaching This Subject</span>
                                <Badge variant="secondary">{subject.classes.length}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {subject.classes.map((classItem) => {
                                    const subjectTeacher =
                                        getSubjectTeacher(classItem);

                                    return (
                                        <div
                                            key={classItem.id}
                                            className="flex items-center justify-between p-4 border rounded-lg"
                                        >
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    <p className="font-medium text-lg">
                                                        {classItem.name}
                                                    </p>
                                                    <Badge variant="outline">
                                                        {classItem.section}
                                                    </Badge>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                                                    <div className="flex items-center space-x-2">
                                                        <Users className="w-4 h-4" />
                                                        <span>{classItem.students_count || 0} students</span>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <User className="w-4 h-4" />
                                                        <span>
                                                            Teacher:{" "}
                                                            {getTeacherFullName(
                                                                subjectTeacher
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <span>Academic Year: {classItem.academic_year}</span>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <span>Capacity: {classItem.capacity}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center py-8">
                                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium mb-2">
                                    No Classes Assigned
                                </h3>
                                <p className="text-muted-foreground mb-4">
                                    This subject is not currently assigned to
                                    any classes.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </SchoolAdminLayout>
    );
}