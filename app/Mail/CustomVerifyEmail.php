<?php

namespace App\Mail;

use App\Services\EmailVerificationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Auth\Notifications\VerifyEmail;

class CustomVerifyEmail extends VerifyEmail
{
    use Queueable;

    /**
     * Build the mail representation of the notification.
     */
    public function toMail($notifiable): MailMessage
    {
        $verificationUrl = $this->verificationUrl($notifiable);
        $emailVerificationService = new EmailVerificationService();

        // Use the service to determine if this is a new account or email change
        $isNewAccount = $emailVerificationService->isNewUser($notifiable);

        return (new MailMessage)
            ->subject($isNewAccount ? 'Verify Your Email Address' : 'Verify Your New Email Address')
            ->line($isNewAccount 
                ? 'Please click the button below to verify your email address.'
                : 'You recently changed your email address. Please click the button below to verify your new email address.')
            ->action('Verify Email Address', $verificationUrl)
            ->line('If you did not create an account or change your email, no further action is required.');
    }
}