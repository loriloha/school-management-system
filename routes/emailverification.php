<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;

// // Email verification route - MUST BE OUTSIDE AUTH MIDDLEWARE (for unauthenticated users)
// Route::get('/email/verify/{id}/{hash}', [VerifyEmailController::class, '__invoke'])
//     ->middleware(['signed', 'throttle:6,1'])
//     ->name('verification.verify');

// // Email Verification Routes (for authenticated users)
// Route::middleware('auth')->group(function () {
//     Route::get('/email/verify', [EmailVerificationPromptController::class, '__invoke'])
//         ->name('verification.notice');

//     Route::post('/email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
//         ->middleware('throttle:6,1')
//         ->name('verification.send');
// });

// Route::post('/resend-verification-from-login', function (Request $request) {
//     $userId = $request->session()->get('verification_user_id');
//     $email = $request->session()->get('verification_email');
    
//     // Try to get user from session ID first, then fall back to email
//     if ($userId) {
//         $user = \App\Models\User::find($userId);
//     } elseif ($email) {
//         $user = \App\Models\User::where('email', $email)->first();
//     } else {
//         return redirect()->route('login')
//             ->with('error', 'Unable to resend verification. Please try logging in again.');
//     }
    
//     if ($user && !$user->hasVerifiedEmail()) {
//         $user->sendEmailVerificationNotification();
        
//         \Illuminate\Support\Facades\Log::info("Verification email resent from login page", [
//             'user_id' => $user->id,
//             'email' => $user->email
//         ]);
        
//         return redirect()->route('login')
//             ->with('status', 'Verification email has been sent! Please check your inbox.')
//             ->with('verification_required', true)
//             ->with('email', $user->email);
//     }
    
//     return redirect()->route('login')
//         ->with('error', 'Unable to resend verification email.');
// })->name('verification.resend.from-login');