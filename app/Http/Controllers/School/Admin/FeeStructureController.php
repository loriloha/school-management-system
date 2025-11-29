<?php

namespace App\Http\Controllers\School\Admin;

use App\Http\Controllers\Controller;
use App\Models\FeeStructure;
use App\Models\FeeCategory;
use App\Models\Classes;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FeeStructureController extends Controller
{
    public function index(Request $request)
{
    $school = auth()->user()->school;
    
    $query = FeeStructure::whereHas('feeCategory', function($query) use ($school) {
            $query->where('school_id', $school->id);
        })
        ->with(['feeCategory', 'class']);

    // Apply filters manually
    $query = $this->applyFilters($query, $request->only('search', 'class_id', 'category_id'));

    $feeStructures = $query->latest()->paginate(10);

    // Get stats for the dashboard
    $stats = $this->getFeeStructureStats($school);

    $classes = Classes::where('school_id', $school->id)
        ->get(['id', 'name', 'section']);

    $feeCategories = FeeCategory::where('school_id', $school->id)
        ->where('is_active', true)
        ->get(['id', 'name']);

    return Inertia::render('School/Admin/FeeStructures/Index', [
        'feeStructures' => [
            'data' => $feeStructures->items(),
            'total' => $feeStructures->total(),
            'active' => $stats['active'],
            'monthly' => $stats['monthly'],
            'overdue' => $stats['overdue'],
        ],
        'filters' => $request->only('search', 'class_id', 'category_id'),
        'classes' => $classes,
        'feeCategories' => $feeCategories,
    ]);
}

private function applyFilters($query, $filters)
{
    if (!empty($filters['search'])) {
        $search = $filters['search'];
        $query->where(function($q) use ($search) {
            $q->whereHas('feeCategory', function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            })->orWhereHas('class', function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('section', 'like', "%{$search}%");
            });
        });
    }

    if (!empty($filters['class_id']) && $filters['class_id'] !== 'all') {
        $query->where('class_id', $filters['class_id']);
    }

    if (!empty($filters['category_id']) && $filters['category_id'] !== 'all') {
        $query->where('fee_category_id', $filters['category_id']);
    }

    return $query;
}


    private function getFeeStructureStats($school)
    {
        $feeStructures = FeeStructure::whereHas('feeCategory', function($query) use ($school) {
            $query->where('school_id', $school->id);
        })->get();

        return [
            'active' => $feeStructures->where('is_active', true)->count(),
            'monthly' => $feeStructures->where('frequency', 'monthly')->count(),
            'overdue' => $this->getOverdueStructuresCount($feeStructures),
        ];
    }

    private function getOverdueStructuresCount($feeStructures)
    {
        $today = now()->format('Y-m-d');
        return $feeStructures->filter(function($structure) use ($today) {
            return $structure->due_date < $today && $structure->is_active;
        })->count();
    }

    public function create()
    {
        $school = auth()->user()->school;
        
        $feeCategories = FeeCategory::where('school_id', $school->id)
            ->where('is_active', true)
            ->get(['id', 'name']);

        $classes = Classes::where('school_id', $school->id)
            ->get(['id', 'name', 'section']);

        return Inertia::render('School/Admin/FeeStructures/Create', [
            'feeCategories' => $feeCategories,
            'classes' => $classes,
        ]);
    }

    public function store(Request $request)
    {
        $school = auth()->user()->school;

        $validated = $request->validate([
            'fee_category_id' => 'required|exists:fee_categories,id',
            'class_id' => 'required|exists:classes,id',
            'amount' => 'required|numeric|min:0',
            'late_fee_percentage' => 'nullable|numeric|min:0|max:100',
            'grace_period_days' => 'nullable|integer|min:0',
            'auto_generate_payments' => 'boolean',
            'frequency' => 'required|in:monthly,quarterly,yearly',
            'due_date' => 'required|date',
            'is_active' => 'boolean',
        ]);

        // Verify that the fee category belongs to the school
        $feeCategory = FeeCategory::where('id', $validated['fee_category_id'])
            ->where('school_id', $school->id)
            ->firstOrFail();

        // Verify that the class belongs to the school
        $class = Classes::where('id', $validated['class_id'])
            ->where('school_id', $school->id)
            ->firstOrFail();

        FeeStructure::create($validated);

        return redirect()->route('school-admin.fee-structures.index')
            ->with('success', 'Fee structure created successfully.');
    }

    public function edit(FeeStructure $feeStructure)
    {
        $school = auth()->user()->school;
        
        // Verify ownership
        if ($feeStructure->feeCategory->school_id !== $school->id) {
            abort(403);
        }

        $feeCategories = FeeCategory::where('school_id', $school->id)
            ->where('is_active', true)
            ->get(['id', 'name']);

        $classes = Classes::where('school_id', $school->id)
            ->get(['id', 'name', 'section']);

        return Inertia::render('School/Admin/FeeStructures/Edit', [
            'feeStructure' => $feeStructure->load(['feeCategory', 'class']),
            'feeCategories' => $feeCategories,
            'classes' => $classes,
        ]);
    }

    public function update(Request $request, FeeStructure $feeStructure)
    {
        $school = auth()->user()->school;
        
        // Verify ownership
        if ($feeStructure->feeCategory->school_id !== $school->id) {
            abort(403);
        }

        $validated = $request->validate([
            'fee_category_id' => 'required|exists:fee_categories,id',
            'class_id' => 'required|exists:classes,id',
            'amount' => 'required|numeric|min:0',
            'late_fee_percentage' => 'nullable|numeric|min:0|max:100',
            'grace_period_days' => 'nullable|integer|min:0',
            'auto_generate_payments' => 'boolean',
            'frequency' => 'required|in:monthly,quarterly,yearly',
            'due_date' => 'required|date',
            'is_active' => 'boolean',
        ]);

        // Verify that the fee category belongs to the school
        $feeCategory = FeeCategory::where('id', $validated['fee_category_id'])
            ->where('school_id', $school->id)
            ->firstOrFail();

        // Verify that the class belongs to the school
        $class = Classes::where('id', $validated['class_id'])
            ->where('school_id', $school->id)
            ->firstOrFail();

        $feeStructure->update($validated);

        return redirect()->route('school-admin.fee-structures.index')
            ->with('success', 'Fee structure updated successfully.');
    }

    public function destroy(FeeStructure $feeStructure)
    {
        $school = auth()->user()->school;
        
        // Verify ownership
        if ($feeStructure->feeCategory->school_id !== $school->id) {
            abort(403);
        }

        // Check if there are payments associated with this fee structure
        if ($feeStructure->payments()->exists()) {
            return redirect()->back()
                ->with('error', 'Cannot delete fee structure with associated payments.');
        }

        $feeStructure->delete();

        return redirect()->route('school-admin.fee-structures.index')
            ->with('success', 'Fee structure deleted successfully.');
    }
}