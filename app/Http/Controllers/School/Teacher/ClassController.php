<?php

namespace App\Http\Controllers\School\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classes;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClassController extends Controller
{
    public function index()
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;
        $schoolId = $teacher->school_id;

        $classes = Classes::where('school_id', $schoolId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->withCount(['students'])
            ->with(['teachers.user'])
            ->get();

        return Inertia::render('School/Teacher/Classes/Index', [
            'classes' => $classes->map(function ($class) {
                return [
                    'id' => $class->id,
                    'name' => $class->name,
                    'section' => $class->section,
                    'academic_year' => $class->academic_year,
                    'students_count' => $class->students_count,
                    'capacity' => $class->capacity,
                    'teachers' => $class->teachers->map(function ($teacher) {
                        return [
                            'name' => $teacher->user->first_name . ' ' . $teacher->user->last_name,
                            'role' => $teacher->pivot->role
                        ];
                    })
                ];
            }),
        ]);
    }

    public function show($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $class = Classes::where('id', $id)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['students.user', 'subjects', 'teachers.user'])
            ->firstOrFail();

        return Inertia::render('School/Teacher/Classes/Show', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name,
                'section' => $class->section,
                'academic_year' => $class->academic_year,
                'capacity' => $class->capacity,
                'description' => $class->description,
                'students' => $class->students->map(function ($student) {
                    return [
                        'id' => $student->id,
                        'name' => $student->user->first_name . ' ' . $student->user->last_name,
                        'admission_number' => $student->admission_number,
                        'grade_level' => $student->grade_level
                    ];
                }),
                'subjects' => $class->subjects,
                'teachers' => $class->teachers->map(function ($teacher) {
                    return [
                        'name' => $teacher->user->first_name . ' ' . $teacher->user->last_name,
                        'role' => $teacher->pivot->role
                    ];
                })
            ],
        ]);
    }

    public function students($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $class = Classes::where('id', $id)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['students.user:id,first_name,last_name,email,phone', 'students.attendances' => function ($query) {
                $query->whereDate('date', today());
            }])
            ->firstOrFail();

        return Inertia::render('School/Teacher/Classes/Students', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name . ' ' . ($class->section ?: ''),
                'capacity' => $class->capacity,
            ],
            'students' => $class->students->map(function ($student) {
                return [
                    'id' => $student->id,
                    'name' => $student->user->first_name . ' ' . $student->user->last_name,
                    'email' => $student->user->email,
                    'phone' => $student->user->phone,
                    'admission_number' => $student->admission_number,
                    'grade_level' => $student->grade_level,
                    'attendance_today' => $student->attendances->first()?->status ?? 'absent'
                ];
            }),
        ]);
    }

    public function attendance($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $class = Classes::where('id', $id)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->firstOrFail();

        $attendance = Attendance::where('class_id', $id)
            ->with(['student.user'])
            ->whereDate('date', '>=', now()->subDays(30))
            ->orderBy('date', 'desc')
            ->get()
            ->groupBy('date');

        return Inertia::render('School/Teacher/Classes/Attendance', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name . ' ' . ($class->section ?: ''),
            ],
            'attendance' => $attendance->map(function ($records, $date) {
                return [
                    'date' => $date,
                    'present' => $records->where('status', 'present')->count(),
                    'absent' => $records->where('status', 'absent')->count(),
                    'late' => $records->where('status', 'late')->count(),
                    'total' => $records->count()
                ];
            })->values(),
        ]);
    }
}
