<?php

namespace App\Mail;

use App\Models\EmployeeInvitation;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EmployeeInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $employee,
        public EmployeeInvitation $invitation,
        public string $activationUrl,
        public string $inviterName,
        public string $roleName,
        public int $expiryHours = 24
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Invitation to Join Baheza Environmental Services (BMS Portal)',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.employee-invitation',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
