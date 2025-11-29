// [file name]: resources/js/Pages/School/Admin/Timetable/Partials/TimetableGrid.jsx
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Edit, Trash2, Clock, MapPin, User, BookOpen, RefreshCw, Coffee, Utensils, Users } from 'lucide-react';
import { router } from '@inertiajs/react';

export default function TimetableGrid({ timetableData, days, classId, periods }) {
    const [classPeriods, setClassPeriods] = useState([]);
    const [isLoadingPeriods, setIsLoadingPeriods] = useState(false);

    const safeDays = Array.isArray(days) ? days : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    useEffect(() => {
        const loadClassPeriods = async () => {
            if (!classId) {
                setClassPeriods(Array.isArray(periods) ? periods.filter(period => period.type === 'class') : []);
                return;
            }

            try {
                setIsLoadingPeriods(true);
                const response = await fetch(route('school-admin.timetable.periods.by-class', classId));
                const data = await response.json();
                setClassPeriods(data.periods || []);
            } catch (error) {
                console.error('Failed to load class periods:', error);
                setClassPeriods(Array.isArray(periods) ? periods.filter(period => period.type === 'class') : []);
            } finally {
                setIsLoadingPeriods(false);
            }
        };

        loadClassPeriods();
    }, [classId, periods]);

    const capitalizeDay = (day) => {
        if (!day || typeof day !== "string") return "Unknown";
        return day.charAt(0).toUpperCase() + day.slice(1);
    };

    const getSubjectInSlot = (day, periodNumber) => {
        if (!timetableData || !timetableData[day]) return null;
        return timetableData[day].find(entry => {
            const entryPeriodNumber = entry.period?.period_number || entry.period_number;
            return entryPeriodNumber?.toString() === periodNumber.toString();
        });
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
        return "Unknown Teacher";
    };

    const editEntry = (timetableId) => {
        router.visit(route("school-admin.timetable.edit", timetableId));
    };

    const deleteEntry = (timetableId) => {
        if (confirm('Are you sure you want to delete this timetable entry?')) {
            router.delete(route('school-admin.timetable.destroy', timetableId), { preserveScroll: true });
        }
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

    const TimeSlot = ({ day, period, subject }) => (
        <div className={`h-16 p-1 rounded-md border transition-all relative group ${
            period.type !== 'class'
                ? getPeriodColor(period.type)
                : 'border-gray-200 bg-white hover:shadow-sm'
        }`}>
            {period.type !== 'class' ? (
                // Non-class period display
                <div className="h-full flex flex-col items-center justify-center text-center p-1">
                    {getPeriodIcon(period.type)}
                    <span className="text-xs font-semibold mt-1 capitalize">{period.type}</span>
                    <span className="text-[10px] text-gray-600 mt-0.5">{period.name}</span>
                </div>
            ) : subject ? (
                // Class period with subject
                <>
                    <div className="flex justify-between items-start mb-1">
                        <div className="flex-1">
                            <h4 className="font-semibold text-xs text-gray-900 leading-tight">
                                {subject.subject?.name ||
                                    subject.name ||
                                    "Unknown Subject"}
                            </h4>
                            {subject.teacher && (
                                <div className="flex items-center gap-1 mt-0.5 text-[10px] text-gray-600">
                                    <User className="w-3 h-3" />
                                    <span className="truncate">
                                        {getTeacherName(subject.teacher)}
                                    </span>
                                </div>
                            )}
                        </div>

                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-1">
                        <Clock className="w-3 h-3" />
                        <span>{subject.period?.start_time || subject.start_time} - {subject.period?.end_time || subject.end_time}</span>
                    </div>
                    {subject.room && (
                        <div className="flex items-center gap-1 text-[10px] text-gray-500">
                            <MapPin className="w-3 h-3" />
                            <span>{subject.room}</span>
                        </div>
                    )}
                    <Badge variant="secondary" className="absolute bottom-0.5 right-0.5 text-[10px]">
                        {subject.period?.name || `Period ${period.period_number}`}
                    </Badge>
                </>
            ) : (
                // Empty class period
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <BookOpen className="w-4 h-4 mb-0.5" />
                    <span className="text-[10px]">Free Period</span>
                </div>
            )}
        </div>
    );

    if (isLoadingPeriods) {
        return (
            <Card>
                <CardContent className="p-6 text-center">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                    <p className="mt-1 text-gray-600 text-xs">Loading periods...</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="py-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <BookOpen className="w-4 h-4" />
                        Timetable Grid View
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                    <p className="text-gray-600 text-xs">
                        View and manage the class timetable.
                    </p>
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
                                {classPeriods.map(period => (
                                    <div key={`period-${period.id}-${period.period_number}`} className="h-16 p-1 border rounded bg-gray-50">
                                        <div className="text-xs font-medium text-gray-900">
                                            {period.name ||
                                                `Period ${period.period_number}`}
                                        </div>
                                        <div className="text-[10px] text-gray-600 mt-0.5">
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
                            {safeDays.map(day => (
                                <div key={`day-${day}`} className="space-y-2">
                                    <div className="h-8 flex items-center justify-center font-semibold text-gray-700 text-xs capitalize">
                                        {capitalizeDay(day)}
                                    </div>
                                    {classPeriods.map((period) => (
                                        <TimeSlot
                                            key={`${day}-${period.id}-${period.period_number}`}
                                            day={day}
                                            period={period}
                                            subject={getSubjectInSlot(day, period.period_number)}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    {periods?.some(p => p.type !== 'class') && (
                        <div className="mt-4 p-2 bg-blue-50 border border-blue-200 rounded-md">
                            <h4 className="font-semibold text-blue-900 text-sm mb-1">Non-Class Periods Legend</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                                <div className="flex items-center gap-1 text-blue-800">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                    <span className="font-medium">Break:</span>
                                    <span>Short breaks between classes</span>
                                </div>
                                <div className="flex items-center gap-1 text-green-800">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span className="font-medium">Lunch:</span>
                                    <span>Lunch break</span>
                                </div>
                                <div className="flex items-center gap-1 text-purple-800">
                                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                    <span className="font-medium">Assembly:</span>
                                    <span>School assembly</span>
                                </div>
                                <div className="flex items-center gap-1 text-gray-800">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                    <span className="font-medium">Class:</span>
                                    <span>Regular class periods</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {Object.values(timetableData || {}).flat().length === 0 && (
                        <div className="mt-4 text-center py-6 border border-dashed border-gray-300 rounded-md">
                            <BookOpen className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <h3 className="text-base font-semibold text-gray-900 mb-1">No Timetable Entries</h3>
                            <p className="text-gray-600 text-xs mb-2">This class doesn't have any timetable entries yet.</p>
                            <p className="text-gray-500 text-xs">Switch to Drag & Drop view to schedule periods.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
