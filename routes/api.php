<?php

use App\Http\Controllers\Api\RammisApiController;
use Illuminate\Support\Facades\Route;

Route::prefix('rammis')
     ->name('rammis.')
     ->middleware('auth.api') // Add this middleware
     ->group(function () {
    // Student lookup by admission number
    Route::get('students/{admission_number}', [RammisApiController::class, 'studentLookup'])
         ->name('student.lookup');

    // Confirm payment from Rammis Mobile App
    Route::post('payments/confirm', [RammisApiController::class, 'confirmPayment'])
         ->name('payment.confirm');

    // Check payment status
    Route::get('payments/status/{transaction_id}', [RammisApiController::class, 'paymentStatus'])
         ->name('payment.status');
});