<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Email Verification Configuration
    |--------------------------------------------------------------------------
    |
    | This file contains the configuration options for email verification
    | in the application.
    |
    */

    /*
    |--------------------------------------------------------------------------
    | Default Password
    |--------------------------------------------------------------------------
    |
    | The default password used for new users. Users with this password
    | are considered new users and will be redirected to password setup.
    |
    */
    'default_password' => env('DEFAULT_USER_PASSWORD', 'password'),

    /*
    |--------------------------------------------------------------------------
    | Redirect Messages
    |--------------------------------------------------------------------------
    |
    | Messages shown to users after email verification based on their status.
    |
    */
    'messages' => [
        'new_user' => 'Email verified successfully. Please set up your password.',
        'existing_user' => 'Email verified successfully. You can now login with your new email.',
        'email_change' => 'Email verified successfully. You can now login with your new email.',
        'already_verified' => 'Email already verified.',
        'verification_failed' => 'Email verification failed. Please try again.',
    ],

    /*
    |--------------------------------------------------------------------------
    | Redirect Reasons
    |--------------------------------------------------------------------------
    |
    | Reasons for redirect decisions used in logging and debugging.
    |
    */
    'redirect_reasons' => [
        'new_user' => 'new_user',
        'existing_user' => 'existing_user_with_custom_password',
        'email_change' => 'email_change_verification',
    ],
];
