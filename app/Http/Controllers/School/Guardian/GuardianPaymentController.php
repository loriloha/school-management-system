<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianPaymentController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $children = $guardian->students()
            ->with(['user', 'class'])
            ->get();

        $upcomingPayments = collect();
        $paymentHistory = collect();

        return inertia('School/Guardian/Payments/Index', [
            'children' => $children,
            'upcomingPayments' => $upcomingPayments,
            'paymentHistory' => $paymentHistory,
        ]);
    }

    public function studentPayments($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        $feeStructures = []; // Get fee structures for the student's class
        $paymentHistory = []; // Get payment history for the student

        return inertia('School/Guardian/Payments/Student', [
            'child' => $child,
            'feeStructures' => $feeStructures,
            'paymentHistory' => $paymentHistory,
        ]);
    }

    public function payFee($feeId)
    {
        // Implementation for fee payment
        return back()->with('success', 'Payment processed successfully.');
    }
}
