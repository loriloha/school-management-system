<?php

namespace App\Traits;

use App\Services\EmailVerificationService;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

trait HandlesEmailVerification
{
    protected EmailVerificationService $emailVerificationService;

    public function __construct()
    {
        $this->emailVerificationService = new EmailVerificationService();
    }

    /**
     * Handle email verification redirect logic
     */
    protected function handleEmailVerificationRedirect(User $user, Request $request, bool $wasNewUser): RedirectResponse
{
    // ✅ FIX: Use the $wasNewUser passed from controller (calculated BEFORE verification)
    
    // Get redirect information
    $redirectInfo = $this->emailVerificationService->getRedirectInfo($user, $wasNewUser);
    
    // Log the decision
    $this->emailVerificationService->logVerificationDecision($user, $wasNewUser, $redirectInfo);
    
    // Handle password setup session if needed
    if (!$redirectInfo['should_redirect_to_login']) {
        $request->session()->put('setup_password_user_id', $user->id);
        $request->session()->put('setup_password_email', $user->email);
    }
    
    return redirect($redirectInfo['url'])->with('status', $redirectInfo['message']);
}

    /**
     * Check if user has custom password
     */
    protected function hasCustomPassword(User $user): bool
    {
        return $this->emailVerificationService->hasCustomPassword($user);
    }

    /**
     * Check if user is new
     */
    protected function isNewUser(User $user): bool
    {
        return $this->emailVerificationService->isNewUser($user);
    }
}