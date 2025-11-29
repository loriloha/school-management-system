<?php

namespace App\Http\Controllers\School\Admin;

use App\Http\Controllers\Controller;
use App\Models\FeeCategory;
use App\Models\School;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class FeeCategoryController extends Controller
{
    public function index(Request $request)
    {
        $school = Auth::user()->school;

        $feeCategories = FeeCategory::where('school_id', $school->id)
            ->withCount(['feeStructures' => function($query) use ($school) {
                $query->where('school_id', $school->id);
            }])
            ->latest()
            ->filter($request->only('search'))
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('School/Admin/FeeCategories/Index', [
            'feeCategories' => $feeCategories,
            'filters' => $request->only('search'),
            'stats' => [
                'total' => FeeCategory::where('school_id', $school->id)->count(),
                'active' => FeeCategory::where('school_id', $school->id)->where('is_active', true)->count(),
                'fee_structures_count' => \App\Models\FeeStructure::whereHas('feeCategory', function($query) use ($school) {
                    $query->where('school_id', $school->id);
                })->count(),
            ]
        ]);
    }

    public function create()
    {
        return Inertia::render('School/Admin/FeeCategories/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $school = Auth::user()->school;

        FeeCategory::create([
            'school_id' => $school->id,
            'name' => $request->name,
            'description' => $request->description,
            'is_active' => $request->is_active ?? true,
        ]);

        return redirect()->route('school-admin.fee-categories.index')
            ->with('success', 'Fee category created successfully.');
    }

    public function show(FeeCategory $feeCategory)
    {
        $this->authorize('view', $feeCategory);

        $feeCategory->load(['feeStructures.class']);

        return Inertia::render('School/Admin/FeeCategories/Show', [
            'feeCategory' => $feeCategory,
        ]);
    }

    public function edit(FeeCategory $feeCategory)
    {
        $this->authorize('update', $feeCategory);

        return Inertia::render('School/Admin/FeeCategories/Edit', [
            'feeCategory' => $feeCategory,
        ]);
    }

    public function update(Request $request, FeeCategory $feeCategory)
    {
        $this->authorize('update', $feeCategory);

        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $feeCategory->update([
            'name' => $request->name,
            'description' => $request->description,
            'is_active' => $request->is_active,
        ]);

        return redirect()->route('school-admin.fee-categories.index')
            ->with('success', 'Fee category updated successfully.');
    }

    public function destroy(FeeCategory $feeCategory)
    {
        $this->authorize('delete', $feeCategory);

        // Check if category has fee structures
        if ($feeCategory->feeStructures()->count() > 0) {
            return redirect()->back()
                ->with('error', 'Cannot delete fee category that has fee structures. Please delete the fee structures first.');
        }

        $feeCategory->delete();

        return redirect()->route('school-admin.fee-categories.index')
            ->with('success', 'Fee category deleted successfully.');
    }

    public function bulkActivate(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:fee_categories,id',
        ]);

        $school = Auth::user()->school;

        FeeCategory::where('school_id', $school->id)
            ->whereIn('id', $request->ids)
            ->update(['is_active' => true]);

        return redirect()->back()->with('success', 'Selected fee categories activated successfully.');
    }

    public function bulkDeactivate(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:fee_categories,id',
        ]);

        $school = Auth::user()->school;

        FeeCategory::where('school_id', $school->id)
            ->whereIn('id', $request->ids)
            ->update(['is_active' => false]);

        return redirect()->back()->with('success', 'Selected fee categories deactivated successfully.');
    }
}