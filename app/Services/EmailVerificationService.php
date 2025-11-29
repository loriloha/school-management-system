<?php

namespace App\Services;

use App\Contracts\EmailVerificationInterface;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class EmailVerificationService implements EmailVerificationInterface
{
    /**
     * Determine if a user is new (never verified email before)
     */
    public function isNewUser(User $user): bool
    {
        $isNew = $user->isNewUser();
        Log::info("isNewUser check:", [
            'user_id' => $user->id,
            'email_verified_at' => $user->email_verified_at,
            'has_custom_password' => $this->hasCustomPassword($user),
            'result' => $isNew
        ]);
        return $isNew;
    }

    /**
     * Check if user has a custom password (not the default 'password')
     */
    public function hasCustomPassword(User $user): bool
    {
        try {
            $hasCustomPassword = $user->hasCustomPassword();
            
            Log::info("Password check for user {$user->id}:", [
                'has_custom_password' => $hasCustomPassword
            ]);
            
            return $hasCustomPassword;
        } catch (\Exception $e) {
            Log::error("Error checking password:", [
                'error' => $e->getMessage(),
                'user_id' => $user->id
            ]);
            return false;
        }
    }

    /**
     * Determine if user should be redirected to login after email verification
     */
    public function shouldRedirectToLogin(User $user, bool $wasNewUser): bool
    {
        $hasCustomPassword = $this->hasCustomPassword($user);
        $shouldRedirect = $hasCustomPassword || !$wasNewUser;

        Log::info("shouldRedirectToLogin check:", [
            'user_id' => $user->id,
            'has_custom_password' => $hasCustomPassword,
            'was_new_user' => $wasNewUser,
            'should_redirect' => $shouldRedirect
        ]);

        return $shouldRedirect;
    }

    /**
     * Get the appropriate redirect URL and message for email verification
     */
    public function getRedirectInfo(User $user, bool $wasNewUser): array
    {
        $hasCustomPassword = $this->hasCustomPassword($user);
        $shouldRedirectToLogin = $this->shouldRedirectToLogin($user, $wasNewUser);
        
        // Determine the reason for redirection
        $reason = '';
        if ($hasCustomPassword) {
            $reason = 'has_custom_password';
        } elseif (!$wasNewUser) {
            $reason = 'email_change';
        } else {
            $reason = 'new_user';
        }

        Log::info("getRedirectInfo:", [
            'user_id' => $user->id,
            'has_custom_password' => $hasCustomPassword,
            'was_new_user' => $wasNewUser,
            'should_redirect_to_login' => $shouldRedirectToLogin,
            'reason' => $reason
        ]);

        // Build the base info array
        $baseInfo = [
            'user_id' => $user->id,
            'role' => $user->role,
            'has_custom_password' => $hasCustomPassword,
            'was_new_user' => $wasNewUser,
            'should_redirect_to_login' => $shouldRedirectToLogin,
            'redirect_reason' => $reason
        ];

        if ($shouldRedirectToLogin) {
            $message = $hasCustomPassword 
                ? config('email_verification.messages.existing_user')
                : config('email_verification.messages.email_change');
                
            $result = array_merge($baseInfo, [
                'url' => route('login'),
                'message' => $message,
                'reason' => $hasCustomPassword 
                    ? config('email_verification.redirect_reasons.existing_user')
                    : config('email_verification.redirect_reasons.email_change'),
            ]);
        } else {
            $result = array_merge($baseInfo, [
                'url' => route('password.setup'),
                'message' => config('email_verification.messages.new_user'),
                'reason' => config('email_verification.redirect_reasons.new_user'),
            ]);
        }

        Log::info("Final redirect info:", $result);
        return $result;
    }

    /**
     * Log email verification decision for debugging
     */
    public function logVerificationDecision(User $user, bool $wasNewUser, array $redirectInfo): void
    {
        Log::info("EMAIL VERIFICATION REDIRECTION DECISION", $redirectInfo);
        
        if ($redirectInfo['should_redirect_to_login']) {
            Log::info("REDIRECTING TO LOGIN", [
                'user_id' => $user->id,
                'reason' => $redirectInfo['reason']
            ]);
        } else {
            Log::info("REDIRECTING TO PASSWORD SETUP - New user with default password", [
                'user_id' => $user->id,
                'role' => $user->role
            ]);
        }
    }
}