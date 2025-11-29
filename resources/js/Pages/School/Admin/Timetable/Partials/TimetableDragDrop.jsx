// [file name]: resources/js/Pages/School/Admin/Timetable/Partials/TimetableDragDrop.jsx
import { useState, useEffect, useMemo } from 'react';
import { usePage, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Save, Plus, Trash2, Clock, MapPin, User, RefreshCw, BookOpen, AlertCircle, CheckCircle2, Coffee, Utensils, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function TimetableDragDrop({
    timetableData,
    days,
    classId,
    periods,
    allTimetables,
}) {
    const { props } = usePage();
    const [timetable, setTimetable] = useState({});
    const [availableSubjects, setAvailableSubjects] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);
    const [draggedSubject, setDraggedSubject] = useState(null);
    const [currentHoverSlot, setCurrentHoverSlot] = useState(null);
    const [classPeriods, setClassPeriods] = useState([]);
    const [needsRefresh, setNeedsRefresh] = useState(false);

    const daysArray = Array.isArray(days) ? days : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    // Load class-specific periods when classId changes
    useEffect(() => {
        const loadClassPeriods = async () => {
            try {
                const response = await fetch(route('school-admin.timetable.periods.by-class', classId));
                const data = await response.json();
                setClassPeriods(data.periods || []);
            } catch (error) {
                console.error('Failed to load class periods:', error);
                setClassPeriods(Array.isArray(periods) ? periods.filter(period => period.type === 'class') : []);
            }
        };

        if (classId) {
            loadClassPeriods();
        } else {
            setClassPeriods(Array.isArray(periods) ? periods.filter(period => period.type === 'class') : []);
        }
    }, [classId, periods]);

    // Load available subjects automatically when class or periods change
    useEffect(() => {
        if (classId && classPeriods.length > 0) {
            loadAvailableSubjects();
        }
    }, [classId, classPeriods.length]);

    const teacherSchedule = useMemo(() => {
        const schedule = {};
        allTimetables?.forEach(entry => {
            if (!entry.teacher_id || !entry.day || !entry.period) return;
            // Use time-based key instead of period_id
            const key = `${entry.teacher_id}-${entry.day}-${entry.period.start_time}-${entry.period.end_time}`;
            schedule[key] = {
                teacher: entry.teacher,
                class: entry.class,
                subject: entry.subject,
                period: entry.period
            };
        });
        return schedule;
    }, [allTimetables]);

    const classSchedule = useMemo(() => {
        const schedule = {};
        allTimetables?.forEach(entry => {
            if (!entry.class_id || !entry.day || !entry.period) return;
            // Use time-based key instead of period_id
            const key = `${entry.class_id}-${entry.day}-${entry.period.start_time}-${entry.period.end_time}`;
            schedule[key] = {
                teacher: entry.teacher,
                class: entry.class,
                subject: entry.subject,
                period: entry.period
            };
        });
        return schedule;
    }, [allTimetables]);

    // Initialize timetable from backend data - FIXED VERSION
    useEffect(() => {
        const initializeTimetable = () => {
            const initialTimetable = {};
            daysArray.forEach(day => {
                // Convert backend timetable data to frontend format
                // Match by period_number instead of period_id since periods may have new IDs
                initialTimetable[day] = (timetableData[day] || []).map(entry => {
                    // Find the current active period that matches this entry's period_number
                    const currentPeriod = classPeriods.find(p =>
                        p.period_number === (entry.period?.period_number || entry.period_number)
                    );

                    return {
                        id: entry.id,
                        subject_id: entry.subject_id,
                        teacher_id: entry.teacher_id,
                        period_id: currentPeriod?.id || entry.period_id, // Use current period ID
                        period_number: entry.period?.period_number || entry.period_number,
                        subject: entry.subject,
                        teacher: entry.teacher,
                        period: currentPeriod || entry.period, // Use current period data
                        start_time: currentPeriod?.start_time || entry.period?.start_time || entry.start_time,
                        end_time: currentPeriod?.end_time || entry.period?.end_time || entry.end_time,
                        period_name: currentPeriod?.name || entry.period?.name || `Period ${entry.period?.period_number || entry.period_number}`,
                        day: entry.day,
                        room: entry.room,
                        period_type: 'regular'
                    };
                }).filter(entry => entry.period_id); // Only include entries with valid current periods
            });
            setTimetable(initialTimetable);
        };

        if (classPeriods.length > 0) {
            initializeTimetable();
        }
    }, [timetableData, classId, daysArray, classPeriods]);

    // Check if we need to refresh data when periods change
    useEffect(() => {
        if (classPeriods.length > 0 && Object.keys(timetable).length > 0) {
            // Check if any timetable entry has invalid period references
            const hasInvalidPeriods = daysArray.some(day =>
                timetable[day]?.some(entry =>
                    !classPeriods.find(p => p.id === entry.period_id)
                )
            );

            if (hasInvalidPeriods) {
                setNeedsRefresh(true);
                toast.info('Period structure changed. Refreshing timetable data...');
                // Auto-refresh after a short delay
                setTimeout(() => {
                    router.reload({
                        only: ['timetableData', 'periods', 'allTimetables'],
                        preserveScroll: true
                    });
                }, 1000);
            }
        }
    }, [classPeriods, timetable]);

    const loadAvailableSubjects = async () => {
        try {
            setIsLoadingSubjects(true);
            const response = await fetch(
                route("school-admin.timetable.subjects.by-class", classId),
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                        "X-Requested-With": "XMLHttpRequest",
                        "X-CSRF-TOKEN": document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute("content"),
                    },
                }
            );
            if (!response.ok)
                throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setAvailableSubjects(data.subjects || []);
        } catch (error) {
            console.error("Failed to load subjects:", error);
            toast.error("Failed to load subjects. Please try again.");
            setAvailableSubjects([]);
        } finally {
            setIsLoadingSubjects(false);
        }
    };

    const checkSlotConflicts = (subject, day, periodId) => {
        if (!subject || !subject.teachers?.[0]) return { available: true, conflicts: {} };

        const teacher = subject.teachers[0];
        const period = classPeriods.find(p => p.id.toString() === periodId);

        if (!period) return { available: true, conflicts: {} };

        const conflicts = {};

        // Check if this exact same subject-teacher combination already exists in this slot in our local state
        const existingInLocalState = timetable[day]?.find(entry =>
            entry.period_id?.toString() === periodId.toString() &&
            entry.subject_id.toString() === subject.id.toString() &&
            entry.teacher_id.toString() === teacher.id.toString()
        );

        // If it's the exact same subject-teacher in the same slot, allow it (we're re-adding)
        if (existingInLocalState) {
            return { available: true, conflicts: {} };
        }

        // Check teacher conflicts in LOCAL STATE first
        const teacherConflictInLocal = Object.values(timetable).flat().find(entry =>
            entry.teacher_id.toString() === teacher.id.toString() &&
            entry.day === day &&
            entry.period_id?.toString() === periodId.toString() &&
            entry.subject_id.toString() !== subject.id.toString() // Different subject
        );

        if (teacherConflictInLocal) {
            conflicts.teacher = `Teacher is already scheduled for ${teacherConflictInLocal.subject?.name || 'another subject'} in this time slot`;
        }

        // Check class conflicts in LOCAL STATE
        const classConflictInLocal = timetable[day]?.find(entry =>
            entry.period_id?.toString() === periodId.toString() &&
            entry.subject_id.toString() !== subject.id.toString() // Different subject
        );

        if (classConflictInLocal) {
            conflicts.class = `This time slot is already occupied by ${classConflictInLocal.subject?.name || 'another subject'}`;
        }

        // If no local conflicts, check database for conflicts with OTHER classes
        if (!teacherConflictInLocal) {
            const teacherTimeConflict = allTimetables?.find(entry =>
                entry.teacher_id.toString() === teacher.id.toString() &&
                entry.day === day &&
                entry.period?.start_time === period.start_time &&
                entry.period?.end_time === period.end_time &&
                entry.class_id.toString() !== classId.toString() // Only other classes
            );

            if (teacherTimeConflict) {
                conflicts.teacher = `Teacher is teaching ${teacherTimeConflict.subject?.name || 'Unknown'} for ${teacherTimeConflict.class?.name || 'Unknown Class'} at the same time`;
            }
        }

        return { available: Object.keys(conflicts).length === 0, conflicts };
    };

    const onDragStart = (result) => {
        const subject = availableSubjects.find(
            (s) => s.id.toString() === result.draggableId
        );
        setDraggedSubject(subject);
    };

    const onDragUpdate = (update) => {
        if (!draggedSubject || !update.destination) {
            setCurrentHoverSlot(null);
            return;
        }
        const { destination } = update;
        if (destination.droppableId.startsWith('slot-')) {
            const [_, day, periodNumber] = destination.droppableId.split('-');
            setCurrentHoverSlot(`${day}-${periodNumber}`);
        } else {
            setCurrentHoverSlot(null);
        }
    };

    const onDragEnd = (result) => {
        setDraggedSubject(null);
        setCurrentHoverSlot(null);
        if (!result.destination) return;
        const { source, destination, draggableId } = result;
        if (source.droppableId === 'available-subjects' && destination.droppableId.startsWith('slot-')) {
            const [_, day, periodNumber] = destination.droppableId.split('-');
            const subject = availableSubjects.find(s => s.id.toString() === draggableId);
            const period = classPeriods.find(p => p.period_number.toString() === periodNumber);

            // Prevent adding subjects to non-class periods
            if (period && period.type !== 'class') {
                toast.error(`Cannot add subjects to ${period.type} periods`);
                return;
            }

            if (subject && period) {
                const conflictResult = checkSlotConflicts(subject, day, period.id.toString());
                if (!conflictResult.available) {
                    let conflictMessage = "Scheduling conflict! ";
                    if (conflictResult.conflicts.teacher)
                        conflictMessage += conflictResult.conflicts.teacher;
                    if (conflictResult.conflicts.class)
                        conflictMessage += conflictResult.conflicts.class;
                    toast.error(conflictMessage, { duration: 5000 });
                    return;
                }

                // Check if this exact entry already exists in local state
                const existingEntry = timetable[day]?.find(entry =>
                    entry.period_id?.toString() === period.id.toString() &&
                    entry.subject_id.toString() === subject.id.toString() &&
                    entry.teacher_id.toString() === subject.teachers?.[0]?.id.toString()
                );

                if (existingEntry) {
                    // If it exists, just update it (in case room changed)
                    setTimetable(prev => ({
                        ...prev,
                        [day]: (prev[day] || []).map(entry =>
                            entry.id === existingEntry.id
                                ? { ...entry, room: `Room ${Math.floor(Math.random() * 20) + 101}` }
                                : entry
                        )
                    }));
                    toast.success(`${subject.name} updated for ${day.charAt(0).toUpperCase() + day.slice(1)} - ${period.name}`);
                } else {
                    // Create new entry
                    const newEntry = {
                        id: `temp-${Date.now()}`,
                        subject_id: subject.id,
                        teacher_id: subject.teachers?.[0]?.id,
                        subject: subject,
                        teacher: subject.teachers?.[0],
                        period_id: period.id,
                        period_number: period.period_number,
                        start_time: period.start_time,
                        end_time: period.end_time,
                        period_name: period.name,
                        day: day,
                        room: `Room ${Math.floor(Math.random() * 20) + 101}`,
                        period_type: 'regular'
                    };
                    setTimetable(prev => ({
                        ...prev,
                        [day]: [...(prev[day] || []), newEntry]
                    }));
                    toast.success(`${subject.name} added to ${day.charAt(0).toUpperCase() + day.slice(1)} - ${period.name}`);
                }
            }
        }
    };

    const getSubjectInSlot = (day, periodNumber) => {
        const period = classPeriods.find(p => p.period_number.toString() === periodNumber);
        if (!period) return null;
        return timetable[day]?.find(entry => entry.period_id?.toString() === period.id.toString());
    };

    const removePeriod = (day, periodNumber) => {
        const period = classPeriods.find(p => p.period_number.toString() === periodNumber);
        if (!period) return;

        setTimetable(prev => ({
            ...prev,
            [day]: (prev[day] || []).filter(entry => entry.period_id?.toString() !== period.id.toString())
        }));
        toast.success("Period removed");
    };

    const getSlotStatus = (day, periodNumber) => {
        const period = classPeriods.find(p => p.period_number.toString() === periodNumber);
        if (!period) return 'available';

        // Non-class periods cannot have subjects
        if (period.type !== 'class') return 'non-class';

        const existingEntry = getSubjectInSlot(day, periodNumber);
        if (existingEntry) return 'occupied';
        if (draggedSubject) {
            const conflictResult = checkSlotConflicts(draggedSubject, day, period.id.toString());
            return conflictResult.available ? 'available' : 'conflict';
        }
        return "available";
    };

    const getSlotConflictData = (day, periodNumber) => {
        const period = classPeriods.find(p => p.period_number.toString() === periodNumber);
        if (!draggedSubject || !period) return {};
        return checkSlotConflicts(draggedSubject, day, period.id.toString()).conflicts;
    };

    const getPeriodIcon = (type) => {
        switch (type) {
            case 'break': return <Coffee className="w-4 h-4" />;
            case 'lunch': return <Utensils className="w-4 h-4" />;
            case 'assembly': return <Users className="w-4 h-4" />;
            default: return <BookOpen className="w-4 h-4" />;
        }
    };

    const getPeriodColor = (type) => {
        switch (type) {
            case 'break': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'lunch': return 'bg-green-100 text-green-800 border-green-200';
            case 'assembly': return 'bg-purple-100 text-purple-800 border-purple-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const saveTimetable = async () => {
        setIsSaving(true);
        try {
            const updates = [];
            daysArray.forEach(day => {
                classPeriods.forEach(period => {
                    const entry = getSubjectInSlot(day, period.period_number.toString());
                    if (entry && entry.subject_id && entry.teacher_id) {
                        updates.push({
                            day: day,
                            period_id: period.id,
                            subject_id: entry.subject_id,
                            teacher_id: entry.teacher_id,
                            room: entry.room || null,
                        });
                    }
                });
            });

            // Use router.post instead of fetch to automatically handle CSRF token
            await router.post(route('school-admin.timetable.bulk-update'), {
                class_id: classId,
                updates: updates
            }, {
                preserveScroll: true,
                onSuccess: (page) => {
                    toast.success('Timetable saved successfully!');
                    // Reload to ensure all data is synchronized
                    router.reload({ only: ['timetableData', 'flash'] });
                },
                onError: (errors) => {
                    toast.error(errors?.error || 'Failed to save timetable');
                }
            });
        } catch (error) {
            console.error("Save error:", error);
            toast.error("Failed to save timetable. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const clearAll = () => {
        const emptyTimetable = {};
        daysArray.forEach((day) => {
            emptyTimetable[day] = [];
        });
        setTimetable(emptyTimetable);
        toast.info("All periods cleared");
    };

    const getTeacherName = (teacher) => {
        if (!teacher) return "No Teacher";
        if (teacher.user)
            return (
                `${teacher.user.first_name || ""} ${
                    teacher.user.last_name || ""
                }`.trim() || "Unknown Teacher"
            );
        if (teacher.first_name || teacher.last_name)
            return `${teacher.first_name || ""} ${
                teacher.last_name || ""
            }`.trim();
        if (teacher.name) return teacher.name;
        return 'Unknown Teacher';
    };

    const refreshData = () => {
        router.reload({
            only: ['timetableData', 'periods', 'allTimetables'],
            preserveScroll: true
        });
    };

    const TimeSlot = ({ day, period, subject, onRemove }) => {
        const slotStatus = getSlotStatus(day, period.period_number.toString());
        const conflictData = getSlotConflictData(day, period.period_number.toString());
        const isHovered = currentHoverSlot === `${day}-${period.period_number}`;

        // Non-class period display
        if (period.type !== 'class') {
            return (
                <div className={`w-full h-16 p-1 rounded-md border ${getPeriodColor(period.type)}`}>
                    <div className="h-full flex flex-col items-center justify-center text-center p-1">
                        {getPeriodIcon(period.type)}
                        <span className="text-xs font-semibold mt-1 capitalize">{period.type}</span>
                        <span className="text-[10px] text-gray-600 mt-0.5">{period.name}</span>
                    </div>
                </div>
            );
        }

        // Class period display
        return (
            <div
                className={`
                w-full h-16 p-1 rounded-md border transition-all relative group overflow-hidden
                ${
                    slotStatus === "conflict"
                        ? `border-red-400 ${
                              isHovered ? "bg-red-200" : "bg-red-100"
                          }`
                        : slotStatus === "occupied"
                        ? "border-gray-300 bg-white"
                        : `border-green-400 ${
                              isHovered ? "bg-green-200" : "bg-green-100"
                          }`
                }
            `}
            >
                {subject ? (
                    <>
                        <div className="flex justify-between items-start mb-1">
                            <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-xs text-gray-900 leading-tight truncate">
                                    {subject.subject?.name ||
                                        subject.name ||
                                        "Unknown"}
                                </h4>
                                {subject.teacher && (
                                    <div className="flex items-center gap-1 mt-0.5 text-[10px] text-gray-600">
                                        <User className="w-3 h-3 flex-shrink-0" />
                                        <span className="truncate">
                                            {getTeacherName(subject.teacher)}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onRemove(day, period.period_number.toString())}
                                className="h-4 w-4 p-0 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                            >
                                <Trash2 className="w-3 h-3" />
                            </Button>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-500">
                            <Clock className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">
                                {period.start_time} - {period.end_time}
                            </span>
                        </div>
                        {subject.room && (
                            <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                <MapPin className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">{subject.room}</span>
                            </div>
                        )}
                        <Badge
                            variant={
                                slotStatus === "conflict"
                                    ? "destructive"
                                    : "secondary"
                            }
                            className="absolute bottom-0.5 right-0.5 text-[10px]"
                        >
                            {period.name}
                        </Badge>
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-0.5">
                        {slotStatus === "conflict" ? (
                            <div className="text-red-600 w-full h-full flex flex-col justify-center">
                                <AlertCircle className="w-3 h-3 mb-0.5 mx-auto flex-shrink-0" />
                                <span className="text-[10px] font-medium block">
                                    Conflict!
                                </span>
                                <div className="max-h-6 overflow-y-auto mt-0.5">
                                    {conflictData.teacher && (
                                        <div className="text-[9px] text-red-500 px-0.5 leading-tight">
                                            {conflictData.teacher}
                                        </div>
                                    )}
                                    {conflictData.class && (
                                        <div className="text-[9px] text-red-500 px-0.5 leading-tight">
                                            {conflictData.class}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div
                                className={
                                    slotStatus === "available"
                                        ? "text-green-600"
                                        : "text-gray-500"
                                }
                            >
                                {slotStatus === "available" &&
                                    draggedSubject && (
                                        <CheckCircle2 className="w-3 h-3 mb-0.5 mx-auto" />
                                    )}
                                {slotStatus === "available" &&
                                    !draggedSubject && (
                                        <Plus className="w-3 h-3 mb-0.5 mx-auto" />
                                    )}
                                <span className="text-[10px] block">
                                    {slotStatus === "available"
                                        ? "Available"
                                        : "Free Period"}
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const SubjectItem = ({ subject, index }) => (
        <Draggable draggableId={subject.id.toString()} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`
                        w-24 h-16 px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs font-medium
                        cursor-move hover:bg-blue-200 transition-colors flex flex-col justify-center
                        ${
                            snapshot.isDragging
                                ? "shadow-md ring-1 ring-blue-300 bg-blue-200"
                                : ""
                        }
                    `}
                    style={{
                        ...provided.draggableProps.style,
                        width: "96px",
                        height: "64px",
                    }}
                >
                    <div className="font-semibold truncate text-center">
                        {subject.name}
                    </div>
                    {subject.code && (
                        <div className="text-[10px] text-blue-600 truncate text-center">
                            ({subject.code})
                        </div>
                    )}
                    {subject.teachers?.[0] && (
                        <div className="text-[10px] text-blue-600 mt-0.5 truncate text-center">
                            {getTeacherName(subject.teachers[0])}
                        </div>
                    )}
                </div>
            )}
        </Draggable>
    );

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="py-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <BookOpen className="w-4 h-4" />
                        Drag & Drop Timetable Editor
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                    <div className="text-gray-600 text-xs">
                        <p>Drag subjects to timetable slots. Non-class periods (break, lunch, assembly) cannot have subjects assigned.</p>
                        <div className="flex items-center gap-2 mt-2 text-xs">
                            <div className="flex items-center gap-1">
                                <div className="w-3 h-3 bg-green-300 border border-green-400 rounded"></div>
                                <span>Available</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-3 h-3 bg-red-300 border border-red-400 rounded"></div>
                                <span>Conflict</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-3 h-3 bg-white border border-gray-300 rounded"></div>
                                <span>Occupied</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-3 h-3 bg-blue-300 border border-blue-400 rounded"></div>
                                <span>Non-Class</span>
                            </div>
                        </div>
                    </div>

                    {needsRefresh && (
                        <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
                            <p className="text-xs text-amber-800">
                                ⚠️ <strong>Period structure updated:</strong> Refreshing timetable data...
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <DragDropContext
                onDragStart={onDragStart}
                onDragUpdate={onDragUpdate}
                onDragEnd={onDragEnd}
            >
                <Card>
                    <CardHeader className="py-3">
                        <CardTitle className="text-base">
                            Available Subjects
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                        <Droppable
                            droppableId="available-subjects"
                            direction="horizontal"
                        >
                            {(provided, snapshot) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className={`flex flex-wrap gap-2 min-h-16 p-2 border border-dashed rounded-md transition-colors ${
                                        snapshot.isDraggingOver
                                            ? "border-blue-400 bg-blue-50"
                                            : "border-gray-300 bg-gray-50"
                                    }`}
                                >
                                    {isLoadingSubjects ? (
                                        <div className="text-center text-gray-500 w-full py-3">
                                            <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-1" />
                                            <p className="text-xs">
                                                Loading subjects...
                                            </p>
                                        </div>
                                    ) : availableSubjects.length > 0 ? (
                                        availableSubjects.map(
                                            (subject, index) => (
                                                <SubjectItem
                                                    key={subject.id}
                                                    subject={subject}
                                                    index={index}
                                                />
                                            )
                                        )
                                    ) : (
                                        <div className="text-center text-gray-500 w-full py-3">
                                            <p className="text-xs">No subjects available</p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={loadAvailableSubjects}
                                                className="mt-1 text-xs"
                                            >
                                                <RefreshCw className="w-3 h-3 mr-1" />
                                                Reload Subjects
                                            </Button>
                                        </div>
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                            <p className="text-xs text-blue-800">
                                💡 <strong>Drag subjects to class periods only.</strong> Non-class periods are for breaks, lunch, and assemblies.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="py-3">
                        <CardTitle className="text-base">
                            Weekly Timetable
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3">
                        <div className="overflow-x-auto">
                            <div className="grid grid-cols-7 gap-2 min-w-max">
                                <div className="space-y-2">
                                    <div className="h-8 flex items-center justify-center font-semibold text-gray-700 text-xs">
                                        Time
                                    </div>
                                    {classPeriods.map((period) => (
                                        <div
                                            key={period.id}
                                            className="h-16 p-1 border rounded bg-gray-50 w-24"
                                        >
                                            <div className="text-xs font-medium text-gray-900 text-center">
                                                {period.name}
                                            </div>
                                            <div className="text-[10px] text-gray-600 mt-0.5 text-center">
                                                {period.start_time} -{" "}
                                                {period.end_time}
                                            </div>
                                            {period.type !== 'class' && (
                                                <Badge variant="outline" className="mt-1 text-[8px] capitalize">
                                                    {period.type}
                                                </Badge>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                {daysArray.map((day) => (
                                    <div key={day} className="space-y-2">
                                        <div className="h-8 flex items-center justify-center font-semibold text-gray-700 text-xs capitalize">
                                            {day.charAt(0).toUpperCase() +
                                                day.slice(1)}
                                        </div>
                                        {classPeriods.map(period => (
                                            <Droppable
                                                key={`${day}-${period.id}`}
                                                droppableId={`slot-${day}-${period.period_number}`}
                                                isDropDisabled={period.type !== 'class'} // Disable dropping on non-class periods
                                            >
                                                {(provided, snapshot) => (
                                                    <div
                                                        {...provided.droppableProps}
                                                        ref={provided.innerRef}
                                                        className="min-h-16 w-24"
                                                        style={{
                                                            minHeight: "64px",
                                                        }}
                                                    >
                                                        <TimeSlot
                                                            day={day}
                                                            period={period}
                                                            subject={getSubjectInSlot(day, period.period_number.toString())}
                                                            onRemove={removePeriod}
                                                        />
                                                        <div
                                                            style={{
                                                                height: snapshot.isDraggingOver ? '4px' : '0px',
                                                                transition: 'height 0.2s ease'
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </Droppable>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </DragDropContext>

            <Card>
                <CardContent className="p-3">
                    <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-600">
                            {Object.values(timetable).flat().length} periods
                            scheduled
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={refreshData}
                                className="text-xs px-2 py-1 h-8"
                            >
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Refresh Data
                            </Button>
                            <Button
                                variant="outline"
                                onClick={clearAll}
                                disabled={
                                    Object.values(timetable).flat().length === 0
                                }
                                className="text-xs px-2 py-1 h-8"
                            >
                                <Trash2 className="w-3 h-3 mr-1" />
                                Clear All
                            </Button>
                            <Button
                                onClick={saveTimetable}
                                disabled={isSaving}
                                className="min-w-24 text-xs px-2 py-1 h-8"
                            >
                                {isSaving ? (
                                    <>
                                        <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-3 h-3 mr-1" />
                                        Save Timetable
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
