<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Timetable;

class StudentTimetableController extends Controller
{
    public function index()
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            return inertia('School/Student/Timetable/Index', [
                'timetable' => [],
                'days' => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
                'class' => null,
            ]);
        }

        $class = $student->class;

        $timetable = Timetable::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $class->id)
            ->where('is_active', true)
            ->get()
            ->groupBy('day');

        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        return inertia('School/Student/Timetable/Index', [
            'timetable' => $timetable,
            'days' => $days,
            'class' => $class,
        ]);
    }

    public function weekly()
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            return inertia('School/Student/Timetable/Weekly', [
                'timetable' => [],
                'class' => null,
            ]);
        }

        $class = $student->class;

        $timetable = Timetable::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $class->id)
            ->where('is_active', true)
            ->get()
            ->groupBy(['day', function ($item) {
                return $item->period_id;
            }]);

        return inertia('School/Student/Timetable/Weekly', [
            'timetable' => $timetable,
            'class' => $class,
        ]);
    }

    public function daily(Request $request)
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            return inertia('School/Student/Timetable/Daily', [
                'timetable' => [],
                'selectedDay' => strtolower(now()->englishDayOfWeek),
                'class' => null,
            ]);
        }

        $class = $student->class;
        $day = $request->get('day', strtolower(now()->englishDayOfWeek));

        $dailyTimetable = Timetable::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $class->id)
            ->where('day', $day)
            ->where('is_active', true)
            ->orderBy('period_id')
            ->get();

        return inertia('School/Student/Timetable/Daily', [
            'timetable' => $dailyTimetable,
            'selectedDay' => $day,
            'class' => $class,
        ]);
    }
}
