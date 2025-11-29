<?php

namespace App\Http\Controllers\School\Admin;

use Inertia\Inertia;
use App\Models\Classes;
use App\Models\Subject;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class AcademicController extends Controller
{
    public function index(Request $request)
{
    // Classes Query
    $classesQuery = Classes::with(['homeroomTeacher', 'teachers', 'subjects'])
        ->where('school_id', auth()->user()->school_id);

    // Subjects Query
    $subjectsQuery = Subject::where('school_id', auth()->user()->school_id);

    // Search functionality
    if ($request->has('search') && $request->search) {
        $search = $request->search;
        $classesQuery->where('name', 'like', "%{$search}%")
                    ->orWhere('section', 'like', "%{$search}%");
        
        $subjectsQuery->where('name', 'like', "%{$search}%")
                     ->orWhere('code', 'like', "%{$search}%");
    }

    $classes = $classesQuery->withCount(['students', 'subjects'])->latest()->paginate(10);
    
    // Use custom counts with explicit SQL to avoid relationship guessing
    $subjects = $subjectsQuery->select('subjects.*')
        ->selectRaw('(
            SELECT COUNT(*) 
            FROM class_subject 
            WHERE class_subject.subject_id = subjects.id
        ) as classes_count')
        ->selectRaw('(
            SELECT COUNT(*) 
            FROM teacher_subject 
            WHERE teacher_subject.subject_id = subjects.id
        ) as teachers_count')
        ->latest()
        ->paginate(10);

    return Inertia::render('School/Admin/Academics/Index', [
        'classes' => $classes,
        'subjects' => $subjects,
        'filters' => $request->only(['search']),
    ]);
}
}
