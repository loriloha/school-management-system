<?php

use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Foundation\Application;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\SchoolController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\Admin\UserPasswordController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\WelcomeController;

Route::get('/', [WelcomeController::class, 'index']);

// Authentication Routes
Route::middleware('guest')->group(function () {
    // Registration
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store']);

    // Login
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);

    // Password Reset
    Route::get('/forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])->name('password.email');

    Route::get('/reset-password/{token}', [NewPasswordController::class, 'create'])->name('password.reset');
    Route::post('/reset-password', [NewPasswordController::class, 'store'])->name('password.store');

    Route::post('/resend-verification-from-login', function (Request $request) {
    $userId = $request->session()->get('verification_user_id');
    $email = $request->session()->get('verification_email');

    // Try to get user from session ID first, then fall back to email
    if ($userId) {
        $user = \App\Models\User::find($userId);
    } elseif ($email) {
        $user = \App\Models\User::where('email', $email)->first();
    } else {
        return redirect()->route('login')
            ->with('error', 'Unable to resend verification. Please try logging in again.');
    }

    if ($user && !$user->hasVerifiedEmail()) {
        $user->sendEmailVerificationNotification();

        \Illuminate\Support\Facades\Log::info("Verification email resent from login page", [
            'user_id' => $user->id,
            'email' => $user->email
        ]);

        return redirect()->route('login')
            ->with('status', 'Verification email has been sent! Please check your inbox.')
            ->with('verification_required', true)
            ->with('email', $user->email);
    }

    return redirect()->route('login')
        ->with('error', 'Unable to resend verification email.');
})->name('verification.resend.from-login');


// Email verification route - MUST BE OUTSIDE AUTH MIDDLEWARE (for unauthenticated users)
Route::get('/email/verify/{id}/{hash}', [VerifyEmailController::class, '__invoke'])
    ->middleware(['signed', 'throttle:6,1'])
    ->name('verification.verify');
});
// Authenticated Routes
Route::middleware('auth')->group(function () {
    // Email Verification Routes (for authenticated users)
    Route::get('/email/verify', [EmailVerificationPromptController::class, '__invoke'])
        ->name('verification.notice');

    Route::post('/email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('verification.send');



    // Logout
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    // Password Confirmation
    Route::get('/confirm-password', [ConfirmablePasswordController::class, 'show'])
        ->name('password.confirm');
    Route::post('/confirm-password', [ConfirmablePasswordController::class, 'store']);
});


// Verified & Authenticated Routes
Route::middleware(['auth', 'verified'])->group(function () {
    // Admin Routes
    Route::prefix('admin')->name('admin.')->middleware(['role:rammis_admin'])->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Users
        Route::resource('users', UserController::class);
        Route::get('/users/{user}', [UserController::class, 'show'])->name('users.show');
        Route::post('/users/bulk-activate', [UserController::class, 'bulkActivate'])->name('users.bulk-activate');
        Route::post('/users/bulk-deactivate', [UserController::class, 'bulkDeactivate'])->name('users.bulk-deactivate');
        Route::post('/users/bulk-delete', [UserController::class, 'bulkDelete'])->name('users.bulk-delete');
        Route::get('/users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');

        // Password reset routes
        Route::post('/users/{user}/password-reset', [UserPasswordController::class, 'reset'])->name('users.password-reset');
        Route::post('/users/bulk-password-reset', [UserPasswordController::class, 'bulkReset'])->name('users.bulk-password-reset');

        // Schools
        Route::resource('schools', SchoolController::class);
        Route::post('/schools/bulk-activate', [SchoolController::class, 'bulkActivate'])->name('schools.bulk-activate');
        Route::post('/schools/bulk-deactivate', [SchoolController::class, 'bulkDeactivate'])->name('schools.bulk-deactivate');


         // Profile Routes
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::get('/profile/edit', [ProfileController::class, 'show'])->name('profile.show');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    });


});



require __DIR__ . '/auth.php';
// Include school routes
require __DIR__.'/school.php';


