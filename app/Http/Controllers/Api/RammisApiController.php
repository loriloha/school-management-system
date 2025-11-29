<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Payment;
use App\Models\FeeStructure;
use App\Models\FeeCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class RammisApiController extends Controller
{
    // public function __construct()
    // {
    //     $this->middleware('auth.api');
    // }

    /**
     * Lookup student by admission number
     */
    public function studentLookup(Request $request, $admissionNumber)
    {
        try {
            DB::beginTransaction();

            $validator = Validator::make(['admission_number' => $admissionNumber], [
                'admission_number' => 'required|string|max:50'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid admission number',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Find student with related data
            $student = Student::with([
                'user:id,first_name,last_name,email,phone',
                'class:id,name',
                'guardians.user:id,first_name,last_name,phone'
            ])
            ->where('admission_number', $admissionNumber)
            ->where('status', 'active')
            ->first();

            if (!$student) {
                return response()->json([
                    'success' => false,
                    'message' => 'Student not found or inactive'
                ], 404);
            }

            // Calculate outstanding fees
            $outstandingFees = $this->calculateOutstandingFees($student);

            $response = [
                'success' => true,
                'data' => [
                    'student_id' => $student->admission_number,
                    'full_name' => $student->user->first_name . ' ' . $student->user->last_name,
                    'class' => $student->class->name ?? 'Not assigned',
                    'parent_guardian' => $this->getPrimaryGuardian($student),
                    'outstanding_amount' => $outstandingFees['total_outstanding'],
                    'fee_breakdown' => $outstandingFees['breakdown'],
                    'academic_year' => $student->class->academic_year ?? '2024/2025'
                ]
            ];

            DB::commit();
            return response()->json($response);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Confirm payment from Rammis Mobile App
     */
    public function confirmPayment(Request $request)
    {
        try {
            DB::beginTransaction();

            $validator = Validator::make($request->all(), [
                'student_id' => 'required|string|exists:students,admission_number',
                'amount' => 'required|numeric|min:0.01',
                'transaction_id' => 'required|string|max:100|unique:payments,transaction_id',
                'payment_date' => 'required|date',
                'payment_method' => 'required|in:bank_branch,mobile_banking,internet_banking,ussd,agent',
                'reference_number' => 'required|string|max:100'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

             $student = Student::where('admission_number', $request->student_id)
                    ->where('status', 'active')
                    ->firstOrFail();

    // Find the specific payment (you might want to modify this logic)
    $payment = Payment::where('student_id', $student->id)
                     ->where('status', '!=', 'paid')
                     ->orderBy('due_date', 'asc')
                     ->firstOrFail();

    $totalDue = $payment->calculateTotalDue();

    if ($request->amount < $totalDue) {
        return response()->json([
            'success' => false,
            'message' => 'Insufficient payment amount. Total due: ' . $totalDue
        ], 422);
    }

    $payment->update([
        'amount_paid' => $request->amount,
        'payment_date' => $request->payment_date,
        'payment_method' => $request->payment_method,
        'transaction_id' => $request->transaction_id,
        'status' => 'paid',
        'reconciliation_data' => json_encode([
            'rammis_reference' => $request->reference_number,
            'confirmed_at' => now()->toISOString(),
            'original_amount' => $payment->original_amount,
            'late_fee_applied' => $payment->late_fee_amount,
            'total_due' => $totalDue,
            'api_request' => $request->all()
        ])
    ]);
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Payment confirmed successfully',
                'data' => [
                    'invoice_number' => $payment->invoice_number,
                    'student_name' => $student->user->first_name . ' ' . $student->user->last_name,
                    'amount_paid' => $payment->amount_paid,
                    'payment_date' => $payment->payment_date,
                    'transaction_id' => $payment->transaction_id
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Payment confirmation failed: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Check payment status
     */
    public function paymentStatus($transactionId)
    {
        try {
            $payment = Payment::where('transaction_id', $transactionId)
                            ->with(['student.user:id,first_name,last_name'])
                            ->first();

            if (!$payment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Transaction not found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'transaction_id' => $payment->transaction_id,
                    'status' => $payment->status,
                    'amount_paid' => $payment->amount_paid,
                    'payment_date' => $payment->payment_date,
                    'student_name' => $payment->student->user->first_name . ' ' . $payment->student->user->last_name,
                    'invoice_number' => $payment->invoice_number
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error checking payment status: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Calculate outstanding fees for student
     */
    private function calculateOutstandingFees(Student $student)
{
    \Log::info('Calculating fees for student', [
        'student_id' => $student->id,
        'admission_number' => $student->admission_number,
        'class_id' => $student->class_id,
        'class_name' => $student->class->name ?? 'No class'
    ]);

    // Get ACTIVE fee structures for student's class where due date is in the future
    $feeStructures = FeeStructure::with('feeCategory')
        ->where('class_id', $student->class_id)
        ->where('is_active', true)
        ->where('due_date', '>=', now()->toDateString()) // Due date is in the future (not expired)
        ->get();

    \Log::info('Active fee structures found', [
        'count' => $feeStructures->count(),
        'structures' => $feeStructures->map(function($fee) {
            return [
                'id' => $fee->id,
                'category' => $fee->feeCategory->name,
                'amount' => $fee->amount,
                'due_date' => $fee->due_date,
                'days_until_due' => now()->diffInDays($fee->due_date, false) // Negative if past due
            ];
        })
    ]);

    $breakdown = [];
    $totalOutstanding = 0;

    foreach ($feeStructures as $fee) {
        // Check if payment already made for this fee
        $paidAmount = Payment::where('student_id', $student->id)
                            ->where('fee_id', $fee->id)
                            ->where('status', 'paid')
                            ->sum('amount_paid');

        $outstanding = $fee->amount - $paidAmount;

        \Log::info('Payment calculation', [
            'fee_id' => $fee->id,
            'category' => $fee->feeCategory->name,
            'total_amount' => $fee->amount,
            'paid_amount' => $paidAmount,
            'outstanding' => $outstanding
        ]);

        // Include fee if there's any outstanding amount (even if partially paid)
        if ($outstanding > 0) {
            $breakdown[] = [
                'fee_type' => $fee->feeCategory->name,
                'amount' => $fee->amount,
                'paid' => $paidAmount,
                'outstanding' => $outstanding,
                'due_date' => $fee->due_date->toDateString(),
                'frequency' => $fee->frequency,
                'is_overdue' => now()->greaterThan($fee->due_date) // Check if overdue
            ];
            $totalOutstanding += $outstanding;
        }
    }

    \Log::info('Final outstanding fees calculation', [
        'student' => $student->admission_number,
        'total_outstanding' => $totalOutstanding,
        'breakdown_count' => count($breakdown),
        'breakdown' => $breakdown
    ]);

    return [
        'total_outstanding' => $totalOutstanding,
        'breakdown' => $breakdown
    ];
}

    /**
     * Get primary guardian information
     */
    private function getPrimaryGuardian(Student $student)
    {
        $primaryGuardian = $student->guardians()
            ->where('is_primary', true)
            ->with('user:id,first_name,last_name,phone')
            ->first();

        if ($primaryGuardian) {
            return [
                'name' => $primaryGuardian->user->first_name . ' ' . $primaryGuardian->user->last_name,
                'phone' => $primaryGuardian->user->phone,
                'relationship' => $primaryGuardian->relationship_to_student
            ];
        }

        return [
            'name' => 'Not specified',
            'phone' => 'Not specified',
            'relationship' => 'Not specified'
        ];
    }

    /**
     * Generate unique invoice number
     */
    private function generateInvoiceNumber()
    {
        return 'INV-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
    }

    /**
     * Get current fee structure ID (simplified - adjust based on your logic)
     */
    private function getCurrentFeeStructureId(Student $student)
    {
        $feeStructure = FeeStructure::where('class_id', $student->class_id)
                                  ->orderBy('due_date', 'desc')
                                  ->first();

        return $feeStructure ? $feeStructure->id : 1; // Fallback ID
    }
}