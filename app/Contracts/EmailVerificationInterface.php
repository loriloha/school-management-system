<?php

namespace App\Contracts;

use App\Models\User;

interface EmailVerificationInterface
{
    /**
     * Determine if a user is new (never verified email before)
     */
    public function isNewUser(User $user): bool;

    /**
     * Check if user has a custom password (not the default 'password')
     */
    public function hasCustomPassword(User $user): bool;

    /**
     * Determine if user should be redirected to login after email verification
     */
    public function shouldRedirectToLogin(User $user, bool $wasNewUser): bool;

    /**
     * Get the appropriate redirect URL and message for email verification
     */
    public function getRedirectInfo(User $user, bool $wasNewUser): array;

    /**
     * Log email verification decision for debugging
     */
    public function logVerificationDecision(User $user, bool $wasNewUser, array $redirectInfo): void;
}
