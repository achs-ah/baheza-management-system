<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class EmployeeInvitedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $employeeName,
        public string $employeeRole,
        public string $invitedBy
    ) {}

    /**
     * Store this notification in the database.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Notification data stored in the notifications table.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'activity',
            'priority' => 'normal',
            'title' => 'New Employee Invitation',
            'message' => "{$this->invitedBy} invited {$this->employeeName} as {$this->employeeRole}.",
            'link' => '/admin/users',
        ];
    }
}
