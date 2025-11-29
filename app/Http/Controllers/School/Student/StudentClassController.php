<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StudentClassController extends Controller
{
    public function index()
    {
        $student = Auth::user()->student;

        // Check if student has a class assigned
        if (!$student || !$student->class) {
            return inertia('School/Student/Classes/Index', [
                'class' => null,
                'classmates' => [],
            ]);
        }

        $class = $student->class->load(['subjects', 'teachers.user']);

        $classmates = $class->students()
            ->with('user')
            ->where('id', '!=', $student->id)
            ->get()
            ->map(function ($classmate) {
                return [
                    'id' => $classmate->id,
                    'name' => $classmate->user->first_name . ' ' . $classmate->user->last_name,
                    'admission_number' => $classmate->admission_number,
                ];
            });

        return inertia('School/Student/Classes/Index', [
            'class' => $class,
            'classmates' => $classmates,
        ]);
    }

    public function show($classId)
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class || $student->class->id != $classId) {
            abort(403, 'Unauthorized action.');
        }

        $class = $student->class->load(['subjects.teachers.user', 'teachers.user']);

        return inertia('School/Student/Classes/Show', [
            'class' => $class,
        ]);
    }
}
