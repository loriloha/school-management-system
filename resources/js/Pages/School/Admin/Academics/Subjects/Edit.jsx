import { Head, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import SchoolAdminLayout from '@/Layouts/SchoolAdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import ConfirmationDialog from '@/Components/ui/confirmation-dialog';
import {
    ArrowLeft,
    Library,
    Users,
    Trash2,
} from 'lucide-react';

export default function Edit({ subject, teachers = [], proficiencyLevels = {} }) {
    // Get the IDs of previously assigned teachers
    const getPreviouslyAssignedTeacherIds = () => {
        if (!subject.teachers || !Array.isArray(subject.teachers)) return [];
        return subject.teachers.map(teacher => teacher.id.toString());
    };

    const [previouslyAssignedTeacherIds] = useState(getPreviouslyAssignedTeacherIds());

    const transformAssignedTeachers = () => {
        if (!subject.teachers || !Array.isArray(subject.teachers)) return [];
        return subject.teachers.map((teacher) => ({
            teacher_id: teacher.id.toString(), // Ensure string format
            name: teacher.user
                ? `${teacher.user.first_name} ${teacher.user.last_name}`
                : teacher.name || '',
            employee_id: teacher.employee_id || '',
            proficiency_level: teacher.pivot?.proficiency_level || 'intermediate',
            years_experience: teacher.pivot?.years_experience !== undefined ? teacher.pivot.years_experience : 0,
            is_existing: true,
        }));
    };

    const { data, setData, errors, put, processing } = useForm({
        name: subject.name || '',
        code: subject.code || '',
        description: subject.description || '',
        assigned_teachers: transformAssignedTeachers(),
    });

    const [dialogState, setDialogState] = useState({
        open: false,
        title: "",
        message: "",
        variant: "default",
        onConfirm: null,
        isLoading: false,
      
    });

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
}

    const handleTeacherToggle = (teacherId) => {
        const currentTeachers = [...data.assigned_teachers];
        const teacherIdStr = teacherId.toString();
        const existingIndex = currentTeachers.findIndex(
            (teacher) => teacher.teacher_id === teacherIdStr
        );

        if (existingIndex > -1) {
            // Remove teacher if already selected
            currentTeachers.splice(existingIndex, 1);
        } else {
            // Add teacher with default values
            const teacherInfo = teachers.find((t) => t.id.toString() === teacherIdStr);
            const isPreviouslyAssigned = previouslyAssignedTeacherIds.includes(teacherIdStr);
            
            currentTeachers.push({
                teacher_id: teacherIdStr,
                name: teacherInfo.name,
                employee_id: teacherInfo.employee_id,
                proficiency_level: 'intermediate',
                years_experience: 0,
                is_existing: true,
                is_previously_assigned: isPreviouslyAssigned
            });
        }

        setData('assigned_teachers', currentTeachers);
    };

    const handleRemoveTeacher = (index) => {
        const updatedTeachers = [...data.assigned_teachers];
        updatedTeachers.splice(index, 1);
        setData('assigned_teachers', updatedTeachers);
    };

    const updateTeacherField = (index, field, value) => {
        const updatedTeachers = [...data.assigned_teachers];
        updatedTeachers[index] = {
            ...updatedTeachers[index],
            [field]: field === 'years_experience' ? parseInt(value) || 0 : value,
        };
        setData('assigned_teachers', updatedTeachers);
    };

    const isTeacherSelected = (teacherId) => {
        const teacherIdStr = teacherId.toString();
        return data.assigned_teachers.some(
            (teacher) => teacher.teacher_id === teacherIdStr
        );
    };

    const isTeacherPreviouslyAssigned = (teacherId) => {
        const teacherIdStr = teacherId.toString();
        return previouslyAssignedTeacherIds.includes(teacherIdStr);
    };

    const isTeacherCurrentlyAssigned = (teacherId) => {
        const teacherIdStr = teacherId.toString();
        const isSelected = isTeacherSelected(teacherIdStr);
        const isPreviouslyAssigned = isTeacherPreviouslyAssigned(teacherIdStr);
        return isSelected && isPreviouslyAssigned;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Check if any data has actually changed
        const originalData = {
            name: subject.name || '',
            code: subject.code || '',
            description: subject.description || '',
        };

        const hasChanges =
            Object.keys(originalData).some(
                (key) => data[key] !== originalData[key]
            ) || JSON.stringify(data.assigned_teachers) !== JSON.stringify(transformAssignedTeachers());

        if (!hasChanges) {
            showConfirmation({
                title: "No Changes Made",
                message: "You haven't made any changes to the subject information.",
                variant: "warning",
                confirmText: "OK",
                onConfirm: () => setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        // Required fields validation
        if (!data.name.trim()) {
            showConfirmation({
                title: 'Missing Information',
                message: 'Please enter a subject name.',
                variant: 'warning',
                confirmText: 'OK',
                onConfirm: () => setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        // Validate that all NEWLY assigned teachers have required fields
        const newlyAssignedTeachers = data.assigned_teachers.filter(teacher => 
            !previouslyAssignedTeacherIds.includes(teacher.teacher_id)
        );
        const invalidTeachers = newlyAssignedTeachers.filter(
            (teacher) => !teacher.proficiency_level || teacher.years_experience === '' || teacher.years_experience === undefined
        );

        if (invalidTeachers.length > 0) {
            showConfirmation({
                title: 'Incomplete Teacher Information',
                message: 'Please specify proficiency level and years of experience for all newly assigned teachers.',
                variant: 'warning',
                confirmText: 'OK',
                onConfirm: () => setDialogState((prev) => ({ ...prev, open: false })),
            });
            return;
        }

        showConfirmation({
            title: "Update Subject",
            message: `Are you sure you want to update the subject "${data.name}"?`,
            variant: "default",
            confirmText: "Update Subject",
            onConfirm: () => {
                setDialogState((prev) => ({ ...prev, isLoading: true }));

                const formData = new FormData();
                
                // Append basic fields
                Object.keys(data).forEach((key) => {
                    if (key === 'assigned_teachers' && data.assigned_teachers.length > 0) {
                        formData.append(
                            'assigned_teachers',
                            JSON.stringify(
                                data.assigned_teachers.map((teacher) => ({
                                    teacher_id: teacher.teacher_id,
                                    proficiency_level: teacher.proficiency_level,
                                    years_experience: teacher.years_experience,
                                }))
                            )
                        );
                    } else if (data[key] !== null && data[key] !== undefined) {
                        formData.append(key, data[key]);
                    }
                });

                put(route('school-admin.subjects.update', subject.id), {
                    data: formData,
                    onSuccess: () => {
                        setDialogState((prev) => ({ ...prev, open: false, isLoading: false }));
                    },
                    onError: () => {
                        setDialogState((prev) => ({ ...prev, isLoading: false }));
                    },
                    onFinish: () => {
                        setDialogState((prev) => ({ ...prev, isLoading: false }));
                    }
                });
            },
        
        });
    };

    const handleCancel = () => {
    const originalData = {
        name: subject.name || '',
        code: subject.code || '',
        description: subject.description || '',
    };

    const hasChanges =
        Object.keys(originalData).some(
            (key) => data[key] !== originalData[key]
        ) || JSON.stringify(data.assigned_teachers) !== JSON.stringify(transformAssignedTeachers());

    if (hasChanges) {
        showConfirmation({
            title: "Discard Changes",
            message: "You have unsaved changes. Are you sure you want to leave this page? All changes will be lost.",
            variant: "warning",
            confirmText: "Discard Changes",
            onConfirm: () => {
                router.get(route("school-admin.academics.index"));
            },
        });
    } else {
        router.get(route("school-admin.academics.index"));
    }
};

    // Separate previously assigned teachers from newly assigned ones
    const previouslyAssignedTeachers = data.assigned_teachers.filter(teacher => 
        previouslyAssignedTeacherIds.includes(teacher.teacher_id)
    );
    const newlyAssignedTeachers = data.assigned_teachers.filter(teacher => 
        !previouslyAssignedTeacherIds.includes(teacher.teacher_id)
    );

    // Debug: Check what's happening
    console.log('Previously assigned IDs:', previouslyAssignedTeacherIds);
    console.log('Current assigned teachers:', data.assigned_teachers);
    console.log('Teachers list:', teachers);

    return (
        <SchoolAdminLayout
            header={
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" onClick={handleCancel}>
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back
                    </Button>
                    <div>
                        <h2 className="font-semibold text-xl text-foreground leading-tight">
                            Edit Subject
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            Update subject information for {subject.name}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Edit Subject - ${subject.name}`} />

            <ConfirmationDialog
                open={dialogState.open}
                onOpenChange={(open) => setDialogState((prev) => ({ ...prev, open }))}
                title={dialogState.title}
                message={dialogState.message}
                variant={dialogState.variant}
                confirmText={dialogState.confirmText}
                cancelText={dialogState.cancelText}
                onConfirm={dialogState.onConfirm}
                isLoading={dialogState.isLoading}
            />

            <form onSubmit={handleSubmit}>
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Subject Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Library className="w-5 h-5" />
                                Subject Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Subject Name *</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g., Mathematics, English Language, Science"
                                        className={errors.name ? 'border-destructive' : ''}
                                        disabled={processing}
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">{errors.name}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="code">Subject Code</Label>
                                    <Input
                                        id="code"
                                        value={data.code}
                                        onChange={(e) => setData('code', e.target.value)}
                                        placeholder="e.g., MATH, ENG, SCI"
                                        className={errors.code ? 'border-destructive' : ''}
                                        disabled={processing}
                                    />
                                    {errors.code && (
                                        <p className="text-sm text-destructive">{errors.code}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData("description", e.target.value)
                                    }
                                    placeholder="Optional subject description..."
                                    rows={4}
                                    className={errors.description ? 'border-destructive' : ''}
                                    disabled={processing}
                                />
                                {errors.description && (
                                    <p className="text-sm text-destructive">
                                        {errors.description}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Assigned Teachers */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                Assigned Teachers
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Available Teachers */}
                            {teachers && teachers.length > 0 && (
                                <div className="space-y-2">
                                    <Label>Select teachers to assign:</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Currently assigned teachers are highlighted in blue. Click to remove or add new teachers.
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {teachers.map((teacher) => {
                                            const isSelected = isTeacherSelected(teacher.id);
                                            const isCurrentlyAssigned = isTeacherCurrentlyAssigned(teacher.id);
                                            
                                            console.log(`Teacher ${teacher.id} (${teacher.name}): selected=${isSelected}, current=${isCurrentlyAssigned}`);
                                            
                                            return (
                                                <Badge
                                                    key={teacher.id}
                                                    variant={isSelected ? "default" : "outline"}
                                                    className={`cursor-pointer px-3 py-1 transition-colors ${
                                                        isCurrentlyAssigned 
                                                            ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                                                            : isSelected
                                                                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                                                : 'bg-transparent hover:bg-muted'
                                                    }`}
                                                    onClick={() => handleTeacherToggle(teacher.id)}
                                                >
                                                    {teacher.name} ({teacher.employee_id})
                                                    {isCurrentlyAssigned && (
                                                        <span className="ml-1 text-xs opacity-90">(current)</span>
                                                    )}
                                                </Badge>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Newly Assigned Teachers (With Details Form) */}
                            {newlyAssignedTeachers.length > 0 && (
                                <div className="space-y-3">
                                    <Label>New Teacher Assignments:</Label>
                                    {newlyAssignedTeachers.map((teacher, index) => {
                                        const originalIndex = data.assigned_teachers.findIndex(t => t.teacher_id === teacher.teacher_id);
                                        const teacherInfo = teachers.find(t => t.id.toString() === teacher.teacher_id);
                                        return (
                                            <div key={teacher.teacher_id} className="p-3 border rounded-lg space-y-2">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-medium">{teacherInfo?.name} ({teacherInfo?.employee_id})</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveTeacher(originalIndex)}
                                                        className="text-destructive hover:text-destructive/80"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Proficiency Level *</Label>
                                                        <Select
                                                            value={teacher.proficiency_level}
                                                            onValueChange={(value) => updateTeacherField(originalIndex, 'proficiency_level', value)}
                                                            disabled={processing}
                                                        >
                                                            <SelectTrigger className="text-sm h-8">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {Object.entries(proficiencyLevels || {}).map(([value, label]) => (
                                                                    <SelectItem key={value} value={value}>
                                                                        {label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Years Experience in this Subject *</Label>
                                                        <Input
                                                            type="number"
                                                            min="0"
                                                            value={teacher.years_experience}
                                                            onChange={(e) => updateTeacherField(originalIndex, 'years_experience', parseInt(e.target.value) || 0)}
                                                            className="text-sm h-8"
                                                            disabled={processing}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {!teachers || teachers.length === 0 && (
                                <div className="text-center py-8">
                                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">No teachers available to assign.</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Create teachers first to assign them to subjects.
                                    </p>
                                </div>
                            )}

                            {errors.assigned_teachers && (
                                <p className="text-sm text-destructive">{errors.assigned_teachers}</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Form Actions */}
                    <div className="flex justify-end space-x-4">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={handleCancel} 
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            disabled={processing}
                        >
                            {processing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                                    Updating...
                                </>
                            ) : (
                                "Update Subject"
                            )}
                        </Button>
                    </div>
                </div>
            </form>
        </SchoolAdminLayout>
    );
}