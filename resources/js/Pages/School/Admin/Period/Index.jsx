// [file name]: resources/js/Pages/School/Admin/Period/Index.jsx

import { Head, usePage, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import SchoolAdminLayout from '@/Layouts/SchoolAdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Alert, AlertDescription } from '@/Components/ui/alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { AlertTriangle, Trash2, Clock, Save, Plus, Copy, Settings, ArrowLeft } from 'lucide-react';

export default function Index() {
    const { classes, schoolPeriods, timetableCount, errors, flash } = usePage().props;
    const [selectedClass, setSelectedClass] = useState('school-wide');
    const [localPeriods, setLocalPeriods] = useState(schoolPeriods || []);
    const [validationWarnings, setValidationWarnings] = useState([]);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [copyDialogOpen, setCopyDialogOpen] = useState(false);
    const [confirmationText, setConfirmationText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); 
    const [copySource, setCopySource] = useState('');
    const [hasCustomPeriods, setHasCustomPeriods] = useState(false);

    // Load periods when class changes
    useEffect(() => {
        if (selectedClass === 'school-wide') {
            setLocalPeriods(schoolPeriods || []);
            setHasCustomPeriods(false);
        } else if (selectedClass) {
            loadClassPeriods(selectedClass);
        }
    }, [selectedClass, schoolPeriods]);

    const loadClassPeriods = async (classId) => {
    try {
        // Use Inertia to visit the class periods page
        router.visit(route('school-admin.periods.by-class', classId));
    } catch (error) {
        console.error('Failed to load class periods:', error);
        // Fallback to school periods
        setLocalPeriods(schoolPeriods || []);
        setHasCustomPeriods(false);
    }
};

    const addPeriod = () => {
        const lastPeriod = localPeriods[localPeriods.length - 1];
        setLocalPeriods([
            ...localPeriods,
            {
                period_number: localPeriods.length + 1,
                start_time: lastPeriod?.end_time || "15:00",
                end_time: "15:45",
                name: `Period ${localPeriods.length + 1}`,
                type: "class",
            },
        ]);
    };

    const removePeriod = (index) => {
        if (localPeriods.length <= 1) return;
        const newPeriods = localPeriods
            .filter((_, i) => i !== index)
            .map((period, i) => ({ ...period, period_number: i + 1 }));
        setLocalPeriods(newPeriods);
    };

    const updatePeriod = (index, field, value) => {
        const newPeriods = [...localPeriods];
        newPeriods[index] = { ...newPeriods[index], [field]: value };

        if (field === 'end_time' && index < newPeriods.length - 1) {
            newPeriods[index + 1] = {
                ...newPeriods[index + 1],
                start_time: value
            };
        }

        setLocalPeriods(newPeriods);
    };

    const validatePeriods = () => {
        const warnings = [];

        localPeriods.forEach((period, index) => {
            if (period.start_time >= period.end_time) {
                warnings.push(
                    `Period ${period.period_number}: Start time must be before end time`
                );
            }

            // Check for gaps between periods

            if (index < localPeriods.length - 1) {
                const currentEnd = period.end_time;
                const nextStart = localPeriods[index + 1].start_time;

                if (currentEnd !== nextStart) {
                    warnings.push(
                        `Gap between Period ${
                            period.period_number
                        } and Period ${localPeriods[index + 1].period_number}`
                    );
                }
            }
        });

        setValidationWarnings(warnings);
        return warnings.length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validatePeriods()) {
            return;
        }


        setIsSubmitting(true);
        try {
            // FIX: Properly handle class_id - don't send null for specific classes
            const classId = selectedClass === 'school-wide' ? null : selectedClass;

            // DEBUG: Log what we're sending
            console.log('Submitting periods:', {
                classId: classId,
                selectedClass: selectedClass,
                periodsCount: localPeriods.length,
                isSchoolWide: selectedClass === 'school-wide'
            });

            await router.post(route('school-admin.periods.store'), {
                periods: localPeriods,
                class_id: classId // Send the actual class ID or null for school-wide
            });
        } catch (error) {
            console.error('Failed to save periods:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCopyPeriods = async () => {
        if (!copySource) return;

        try {
            await router.post(route('school-admin.periods.copy'), {
                source_class_id: copySource,
                target_class_id: selectedClass
            });
            setCopyDialogOpen(false);
            loadClassPeriods(selectedClass);
        } catch (error) {
            console.error('Failed to copy periods:', error);
        }
    };

    const handleDeleteAll = async () => {
        if (confirmationText !== 'DELETE_ALL_PERIODS') return;

        setIsDeleting(true);
        try {
            await router.post(route('school-admin.periods.destroy-all'), {
                confirmation: confirmationText,
                class_id: selectedClass === 'school-wide' ? null : selectedClass
            });
            setDeleteDialogOpen(false);
            setConfirmationText('');
            if (selectedClass === 'school-wide') {
                setLocalPeriods(schoolPeriods || []);
            } else {
                loadClassPeriods(selectedClass);
            }
        } catch (error) {
            console.error("Failed to delete periods:", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <SchoolAdminLayout>
            <Head title="Manage School Periods" />
            <div className="space-y-6">

                <div className="flex justify-between items-center">

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            School Periods
                        </h1>
                        <p className="text-gray-600">
                            Define and manage your daily schedule structure
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => setDeleteDialogOpen(true)}
                        className="flex items-center gap-2"
                    >
                        <Trash2 className="w-4 h-4" />
                        Reset All Periods
                    </Button>
                </div>

                     <Button variant="ghost" size="sm" asChild>
                            <Link href={route('school-admin.timetable.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Link>
                        </Button>
                

                {/* Class Selection */}
                <Card>
                    <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                            <div className="flex-1">
                                <Label htmlFor="class-select" className="text-sm font-medium mb-2 block">
                                    Manage Periods For
                                </Label>
                                <Select value={selectedClass} onValueChange={setSelectedClass}>
                                    <SelectTrigger className="w-full sm:w-64">
                                        <SelectValue placeholder="Select School-Wide or Specific Class" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="school-wide">School-Wide Periods (Default)</SelectItem>
                                        {classes.map((classItem) => (
                                            <SelectItem key={classItem.id} value={classItem.id.toString()}>
                                                {classItem.name} {classItem.section ? `- ${classItem.section}` : ''}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {selectedClass && selectedClass !== 'school-wide' && (
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => setCopyDialogOpen(true)}
                                        className="flex items-center gap-2"
                                    >
                                        <Copy className="w-4 h-4" />
                                        Copy From
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={() => setDeleteDialogOpen(true)}
                                        className="flex items-center gap-2"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Reset {selectedClass !== 'school-wide' ? 'Class' : 'All'} Periods
                                    </Button>
                                </div>
                            )}
                        </div>

                        {selectedClass && selectedClass !== 'school-wide' && hasCustomPeriods && (
                            <Alert className="mt-3 bg-blue-50 border-blue-200">
                                <AlertDescription className="text-blue-800">
                                    <strong>Custom Periods:</strong> This class has its own period structure.
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>

                {/* Warning Alert */}
                {timetableCount > 0 && (
                    <Alert variant="destructive">
                        <AlertTriangle className="w-4 h-4" />
                        <AlertDescription>
                            <strong>Warning:</strong> You have {timetableCount}{" "}
                            timetable entries scheduled. Changing periods may
                            affect your existing timetable. Use "Reset All
                            Periods" only if you want to completely clear the
                            timetable.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Flash Messages */}
                {flash.success && (
                    <Alert className="bg-green-50 border-green-200">
                        <AlertDescription className="text-green-800">
                            {flash.success}
                        </AlertDescription>
                    </Alert>
                )}

                {flash.error && (
                    <Alert variant="destructive">
                        <AlertDescription>{flash.error}</AlertDescription>
                    </Alert>
                )}

                {/* Main Periods Management */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Clock className="w-5 h-5" />
                            {selectedClass === 'school-wide' ? 'School-Wide' : 'Class-Specific'} Schedule Structure
                            {selectedClass !== 'school-wide' && (
                                <Badge variant="outline" className="ml-2">
                                    Class: {classes.find(c => c.id.toString() === selectedClass)?.name}
                                </Badge>
                            )}
                            {selectedClass !== 'school-wide' && !hasCustomPeriods && (
                                <Badge variant="outline" className="ml-2">Using School-Wide Periods</Badge>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Validation Warnings */}
                            {validationWarnings.length > 0 && (
                                <Alert variant="destructive">
                                    <AlertTriangle className="w-4 h-4" />
                                    <AlertDescription>
                                        <ul className="list-disc list-inside space-y-1">
                                            {validationWarnings.map(
                                                (warning, index) => (
                                                    <li key={index}>
                                                        {warning}
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Periods List */}
                            <div className="space-y-3">
                                {localPeriods.map((period, index) => (
                                    <div
                                        key={index}
                                        className="flex items-end gap-3 p-4 border rounded-lg bg-gray-50"
                                    >
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor={`period-${index}-number`}
                                                className="text-sm font-medium"
                                            >
                                                Period #
                                            </Label>
                                            <Input
                                                id={`period-${index}-number`}
                                                type="number"
                                                value={period.period_number}
                                                onChange={(e) =>
                                                    updatePeriod(
                                                        index,
                                                        "period_number",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                min="1"
                                                className="w-20"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor={`period-${index}-start`}
                                                className="text-sm font-medium"
                                            >
                                                Start Time
                                            </Label>
                                            <Input
                                                id={`period-${index}-start`}
                                                type="time"
                                                value={period.start_time}
                                                onChange={(e) =>
                                                    updatePeriod(
                                                        index,
                                                        "start_time",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-32"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor={`period-${index}-end`}
                                                className="text-sm font-medium"
                                            >
                                                End Time
                                            </Label>
                                            <Input
                                                id={`period-${index}-end`}
                                                type="time"
                                                value={period.end_time}
                                                onChange={(e) =>
                                                    updatePeriod(
                                                        index,
                                                        "end_time",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-32"
                                            />
                                        </div>

                                        <div className="space-y-2 flex-1">
                                            <Label
                                                htmlFor={`period-${index}-name`}
                                                className="text-sm font-medium"
                                            >
                                                Period Name
                                            </Label>
                                            <Input
                                                id={`period-${index}-name`}
                                                value={period.name}
                                                onChange={(e) =>
                                                    updatePeriod(
                                                        index,
                                                        "name",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="e.g., Period 1, Morning Break"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor={`period-${index}-type`}
                                                className="text-sm font-medium"
                                            >
                                                Type
                                            </Label>
                                            <select
                                                id={`period-${index}-type`}
                                                value={period.type}
                                                onChange={(e) =>
                                                    updatePeriod(
                                                        index,
                                                        "type",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option value="class">
                                                    Class
                                                </option>
                                                <option value="break">
                                                    Break
                                                </option>
                                                <option value="lunch">
                                                    Lunch
                                                </option>
                                                <option value="assembly">
                                                    Assembly
                                                </option>
                                            </select>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => removePeriod(index)}
                                            disabled={localPeriods.length <= 1}
                                            className="mb-2"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={addPeriod}
                                    className="flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Period
                                </Button>

                                <Button
                                    type="submit"
                                    className="flex items-center gap-2"
                                    disabled={isSubmitting}
                                >
                                    <Save className="w-4 h-4" />
                                    {isSubmitting ? 'Saving...' : `Save ${selectedClass === 'school-wide' ? 'School' : 'Class'} Periods`}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Copy Periods Dialog */}
                <Dialog open={copyDialogOpen} onOpenChange={setCopyDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Copy className="w-5 h-5" />
                                Copy Periods From Another Class
                            </DialogTitle>
                            <DialogDescription>
                                Select a class to copy its period structure to the current class.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2">
                            <Label htmlFor="source-class">Copy From Class</Label>
                            <Select value={copySource} onValueChange={setCopySource}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select source class" />
                                </SelectTrigger>
                                <SelectContent>
                                    {classes.filter(c => c.id.toString() !== selectedClass).map((classItem) => (
                                        <SelectItem key={classItem.id} value={classItem.id.toString()}>
                                            {classItem.name} {classItem.section ? `- ${classItem.section}` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setCopyDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleCopyPeriods}
                                disabled={!copySource}
                            >
                                Copy Periods
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog
                    open={deleteDialogOpen}
                    onOpenChange={setDeleteDialogOpen}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-destructive">
                                <AlertTriangle className="w-5 h-5" />
                                Reset {selectedClass === 'school-wide' ? 'All' : 'Class'} Periods
                            </DialogTitle>
                            <DialogDescription>
                                <div className="space-y-3">
                                    <p className="font-semibold">
                                        This action cannot be undone. This will
                                        permanently:
                                    </p>
                                    <ul className="list-disc list-inside space-y-1 text-destructive">
                                        <li>Delete all {localPeriods.length} current periods</li>
                                        <li>Delete all timetable entries for {selectedClass === 'school-wide' ? 'the school' : 'this class'}</li>
                                        {selectedClass === 'school-wide' && <li>Reset to default period structure</li>}
                                    </ul>
                                    <p className="pt-2">
                                        Type <strong>DELETE_ALL_PERIODS</strong>{" "}
                                        to confirm.
                                    </p>
                                </div>
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2">
                            <Label htmlFor="confirmation">Confirmation</Label>
                            <Input
                                id="confirmation"
                                type="text"
                                value={confirmationText}
                                onChange={(e) =>
                                    setConfirmationText(e.target.value)
                                }
                                placeholder="DELETE_ALL_PERIODS"
                                className="font-mono"
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setDeleteDialogOpen(false);
                                    setConfirmationText("");
                                }}
                                disabled={isDeleting}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleDeleteAll}
                                disabled={
                                    confirmationText !== "DELETE_ALL_PERIODS" ||
                                    isDeleting
                                }
                            >
                                {isDeleting ? 'Resetting...' : `Reset ${selectedClass === 'school-wide' ? 'All' : 'Class'} Periods`}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </SchoolAdminLayout>
    );
}
