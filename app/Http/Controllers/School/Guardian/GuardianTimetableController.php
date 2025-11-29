<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianTimetableController extends Controller
{
  public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $children = $guardian->students()
            ->with(['user', 'class']) // Make sure user relationship is loaded
            ->get()
            ->map(function ($child) {
                $timetableSummary = $this->getTimetableSummary($child);
                $todaysClasses = $this->getTodaysClasses($child);

                return [
                    'id' => $child->id,
                    'name' => $child->user->first_name . ' ' . $child->user->last_name,
                    'class' => $child->class ? $child->class->name . ($child->class->section ? ' - ' . $child->class->section : '') : 'No Class',
                    'grade_level' => $child->grade_level,
                    'total_subjects' => $timetableSummary['total_subjects'],
                    'total_periods' => $timetableSummary['total_periods'],
                    'has_timetable' => $timetableSummary['has_timetable'],
                    'todays_classes' => $todaysClasses,
                    // Include user data explicitly
                    'user' => [
                        'id' => $child->user->id,
                        'first_name' => $child->user->first_name,
                        'last_name' => $child->user->last_name,
                        'email' => $child->user->email,
                        'profile_img' => $child->user->profile_img,
                    ],
                ];
            });

        return inertia('School/Guardian/Timetable/Index', [
            'children' => $children,
        ]);
    }

    public function studentTimetable($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        if (!$child->class) {
            return inertia('School/Guardian/Timetable/Student', [
                'child' => [
                    'id' => $child->id,
                    'user' => [
                        'first_name' => $child->user->first_name,
                        'last_name' => $child->user->last_name,
                    ],
                    'class' => null,
                ],
                'timetable' => [], // Send empty array instead of grouped object
                'days' => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
            ]);
        }

        // Get timetable as flat array for frontend processing
        $timetable = Timetable::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $child->class_id)
            ->where('is_active', true)
            ->get()
            ->map(function ($slot) {
                return [
                    'id' => $slot->id,
                    'day' => $slot->day,
                    'period_id' => $slot->period_id,
                    'subject' => [
                        'name' => $slot->subject->name,
                    ],
                    'teacher' => [
                        'user' => [
                            'first_name' => $slot->teacher->user->first_name,
                            'last_name' => $slot->teacher->user->last_name,
                        ]
                    ],
                    'period' => [
                        'id' => $slot->period->id,
                        'period_number' => $slot->period->period_number,
                        'start_time' => $slot->period->start_time,
                        'end_time' => $slot->period->end_time,
                        'name' => $slot->period->name ?? 'Period ' . $slot->period->period_number,
                        'type' => $slot->period->type,
                    ],
                    'room' => $slot->room,
                ];
            });

        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        return inertia('School/Guardian/Timetable/Student', [
            'child' => [
                'id' => $child->id,
                'user' => [
                    'first_name' => $child->user->first_name,
                    'last_name' => $child->user->last_name,
                ],
                'class' => $child->class ? [
                    'id' => $child->class->id,
                    'name' => $child->class->name,
                    'section' => $child->class->section,
                ] : null,
            ],
            'timetable' => $timetable, // Send as flat array
            'days' => $days,
        ]);
    }

    private function getTimetableSummary($student)
    {
        if (!$student->class) {
            return [
                'total_subjects' => 0,
                'total_periods' => 0,
                'has_timetable' => false
            ];
        }

        $timetable = Timetable::where('class_id', $student->class_id)
            ->where('is_active', true)
            ->get();

        $totalSubjects = $timetable->unique('subject_id')->count();
        $totalPeriods = $timetable->count();

        return [
            'total_subjects' => $totalSubjects,
            'total_periods' => $totalPeriods,
            'has_timetable' => $totalPeriods > 0,
        ];
    }

    private function getTodaysClasses($student)
    {
        if (!$student->class) {
            return [];
        }

        $dayOfWeek = strtolower(now()->englishDayOfWeek);

        return Timetable::with(['subject', 'period'])
            ->where('class_id', $student->class_id)
            ->where('day', $dayOfWeek)
            ->where('is_active', true)
            ->orderBy('period_id')
            ->get()
            ->map(function ($timetable) {
                return [
                    'subject' => $timetable->subject->name,
                    'start_time' => $timetable->period->start_time,
                    'end_time' => $timetable->period->end_time,
                    'period_name' => $timetable->period->name ?? 'Period ' . $timetable->period->period_number,
                    'room' => $timetable->room,
                ];
            });
    }
}
