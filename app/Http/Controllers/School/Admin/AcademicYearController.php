<?php
// app/Http/Controllers/School/Admin/AcademicYearController.php

namespace App\Http\Controllers\School\Admin;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\School;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class AcademicYearController extends Controller
{
    public function index()
    {
        $academicYears = AcademicYear::where('school_id', auth()->user()->school_id)
            ->orderBy('start_date', 'desc')
            ->get();

        return Inertia::render('School/Admin/AcademicYears/Index', [
            'academicYears' => $academicYears,
        ]);
    }

    public function create()
    {
        return Inertia::render('School/Admin/AcademicYears/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'year_name' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'is_current' => 'boolean',
        ]);

        DB::transaction(function () use ($request) {
            // If setting as current, remove current status from other academic years
            if ($request->is_current) {
                AcademicYear::where('school_id', auth()->user()->school_id)
                    ->update(['is_current' => false]);
            }

            AcademicYear::create([
                'school_id' => auth()->user()->school_id,
                'year_name' => $request->year_name,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'is_current' => $request->is_current ?? false,
            ]);
        });

        return redirect()->route('school-admin.academic-years.index')
            ->with('success', 'Academic year created successfully.');
    }

    public function edit(AcademicYear $academicYear)
    {
        // Authorization check - ensure academic year belongs to user's school
        if ($academicYear->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        return Inertia::render('School/Admin/AcademicYears/Edit', [
            'academicYear' => $academicYear,
        ]);
    }

    public function update(Request $request, AcademicYear $academicYear)
    {
        // Authorization check
        if ($academicYear->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $request->validate([
            'year_name' => 'required|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'is_current' => 'boolean',
        ]);

        DB::transaction(function () use ($request, $academicYear) {
            // If setting as current, remove current status from other academic years
            if ($request->is_current) {
                AcademicYear::where('school_id', auth()->user()->school_id)
                    ->where('id', '!=', $academicYear->id)
                    ->update(['is_current' => false]);
            }

            $academicYear->update([
                'year_name' => $request->year_name,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'is_current' => $request->is_current ?? $academicYear->is_current,
            ]);
        });

        return redirect()->route('school-admin.academic-years.index')
            ->with('success', 'Academic year updated successfully.');
    }

    public function destroy(AcademicYear $academicYear)
    {
        // Authorization check
        if ($academicYear->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        // Prevent deletion of current academic year
        if ($academicYear->is_current) {
            return redirect()->back()
                ->with('error', 'Cannot delete the current academic year.');
        }

        $academicYear->delete();

        return redirect()->route('school-admin.academic-years.index')
            ->with('success', 'Academic year deleted successfully.');
    }

    public function setCurrent(AcademicYear $academicYear)
    {
        // Authorization check
        if ($academicYear->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        DB::transaction(function () use ($academicYear) {
            // Remove current status from all academic years
            AcademicYear::where('school_id', auth()->user()->school_id)
                ->update(['is_current' => false]);

            // Set selected academic year as current
            $academicYear->update(['is_current' => true]);
        });

        return redirect()->route('school-admin.academic-years.index')
            ->with('success', 'Academic year set as current successfully.');
    }
}
