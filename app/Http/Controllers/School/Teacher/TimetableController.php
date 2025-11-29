<?php

namespace App\Http\Controllers\School\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Timetable;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TimetableController extends Controller
{
    public function index()
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $timetable = Timetable::where('teacher_id', $teacherId)
            ->with(['class', 'subject', 'period']) // Add period to the relationship
            ->join('periods', 'timetables.period_id', '=', 'periods.id') // Join with periods table
            ->orderBy('periods.start_time') // Order by start_time from periods table
            ->select('timetables.*') // Select only timetable columns
            ->get()
            ->groupBy('day');

        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        $formattedTimetable = [];
        foreach ($days as $day) {
            $formattedTimetable[$day] = $timetable->get($day, collect())
                ->sortBy(function($slot) {
                    return $slot->period->start_time ?? '';
                })
                ->values()
                ->map(function($slot) {
                    return [
                        'id' => $slot->id,
                        'class_name' => $slot->class->name . ' ' . ($slot->class->section ?: ''),
                        'subject_name' => $slot->subject->name,
                        'start_time' => $slot->period->start_time, // Get from period relationship
                        'end_time' => $slot->period->end_time,     // Get from period relationship
                        'room' => $slot->room,
                    ];
                });
        }

        return Inertia::render('School/Teacher/Timetable/Index', [
            'timetable' => $formattedTimetable,
        ]);
    }

    public function weekly()
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $weekStart = Carbon::now()->startOfWeek();
        $weekEnd = Carbon::now()->endOfWeek();

        $weeklyTimetable = Timetable::where('teacher_id', $teacherId)
            ->with(['class', 'subject', 'period']) // Add period to the relationship
            ->join('periods', 'timetables.period_id', '=', 'periods.id') // Join with periods table
            ->orderBy('periods.start_time') // Order by start_time from periods table
            ->select('timetables.*') // Select only timetable columns
            ->get()
            ->groupBy('day')
            ->map(function($slots, $day) {
                return $slots->sortBy(function($slot) {
                    return $slot->period->start_time ?? '';
                })
                ->values()
                ->map(function($slot) {
                    return [
                        'class_name' => $slot->class->name . ' ' . ($slot->class->section ?: ''),
                        'subject_name' => $slot->subject->name,
                        'start_time' => $slot->period->start_time, // Get from period relationship
                        'end_time' => $slot->period->end_time,     // Get from period relationship
                        'room' => $slot->room,
                    ];
                });
            });

        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        $formattedWeekly = [];

        foreach ($days as $day) {
            $formattedWeekly[$day] = [
                'date' => $weekStart->copy()->next($day)->format('M j'),
                'slots' => $weeklyTimetable->get($day, collect())
            ];
        }

        return Inertia::render('School/Teacher/Timetable/Weekly', [
            'weeklyTimetable' => $formattedWeekly,
            'weekRange' => $weekStart->format('M j') . ' - ' . $weekEnd->format('M j, Y'),
        ]);
    }

    public function daily()
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $today = strtolower(now()->format('l'));

        $dailyTimetable = Timetable::where('teacher_id', $teacherId)
            ->where('day', $today)
            ->with(['class', 'subject', 'period']) // Add period to the relationship
            ->join('periods', 'timetables.period_id', '=', 'periods.id') // Join with periods table
            ->orderBy('periods.start_time') // Order by start_time from periods table
            ->select('timetables.*') // Select only timetable columns
            ->get()
            ->map(function($slot) {
                return [
                    'id' => $slot->id,
                    'class_id' => $slot->class_id,
                    'class_name' => $slot->class->name . ' ' . ($slot->class->section ?: ''),
                    'subject_name' => $slot->subject->name,
                    'start_time' => $slot->period->start_time, // Get from period relationship
                    'end_time' => $slot->period->end_time,     // Get from period relationship
                    'room' => $slot->room,
                    'status' => $this->getClassStatus($slot->period->start_time, $slot->period->end_time),
                ];
            });

        return Inertia::render('School/Teacher/Timetable/Daily', [
            'dailyTimetable' => $dailyTimetable,
            'today' => now()->format('l, F j, Y'),
        ]);
    }

    private function getClassStatus($startTime, $endTime)
    {
        $now = now();
        $start = Carbon::createFromTimeString($startTime);
        $end = Carbon::createFromTimeString($endTime);

        if ($now->lt($start)) {
            return 'upcoming';
        } elseif ($now->between($start, $end)) {
            return 'ongoing';
        } else {
            return 'completed';
        }
    }
}
