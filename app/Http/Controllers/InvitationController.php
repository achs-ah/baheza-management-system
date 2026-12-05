<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\EmployeeInvitation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class InvitationController extends Controller
{
    /**
     * Display the invitation acceptance page for the employee.
     */
    public function showAccept(Request $request, string $token): Response|SymfonyResponse
    {
        $invitation = EmployeeInvitation::findByToken($token);

        if (! $invitation) {
            return Inertia::render('Auth/InvitationError', [
                'errorType' => 'not_found',
                'message' => 'This invitation link is invalid or could not be found.',
            ])->toResponse($request)->setStatusCode(410);
        }

        if ($invitation->status === 'accepted') {
            return Inertia::render('Auth/InvitationError', [
                'errorType' => 'already_accepted',
                'message' => 'This invitation has already been accepted. You can sign in using your credentials.',
            ])->toResponse($request)->setStatusCode(410);
        }

        if ($invitation->status === 'cancelled') {
            return Inertia::render('Auth/InvitationError', [
                'errorType' => 'cancelled',
                'message' => 'This invitation has been cancelled by company management. Please contact an administrator.',
            ])->toResponse($request)->setStatusCode(410);
        }

        if ($invitation->isExpired()) {
            return Inertia::render('Auth/InvitationError', [
                'errorType' => 'expired',
                'message' => 'This invitation link has expired. Please ask your manager to send a new invitation.',
            ])->toResponse($request)->setStatusCode(410);
        }

        return Inertia::render('Auth/AcceptInvitation', [
            'invitation' => [
                'token' => $token,
                'name' => $invitation->user->name,
                'email' => $invitation->email,
                'role' => $invitation->role,
                'expires_at' => $invitation->expires_at->toIso8601String(),
                'inviter_name' => $invitation->inviter?->name ?? 'Company Administration',
            ],
        ]);
    }

    /**
     * Process the employee password setting and account activation.
     */
    public function storeAccept(Request $request, string $token): RedirectResponse
    {
        $invitation = EmployeeInvitation::findByToken($token);

        if (! $invitation || ! $invitation->isValid()) {
            abort(410, 'This invitation is either invalid, cancelled, or has expired.');
        }

        $validated = $request->validate([
            'password' => ['required', 'string', 'confirmed', Password::default()],
        ]);

        $user = $invitation->user;

        // Set secure password and activate employee account
        $user->password = Hash::make($validated['password']);
        $user->is_active = true;
        $user->save();

        // Mark invitation accepted
        $invitation->status = 'accepted';
        $invitation->accepted_at = now();
        $invitation->save();

        // Record audit trail
        AuditLog::record(
            'invitation.accepted',
            "Employee [{$user->name}] accepted their invitation and activated their official account with role [{$invitation->role}].",
            'EmployeeInvitation',
            $invitation->id,
            $user->id
        );

        return redirect()->route('login')
            ->with('status', 'Your password has been successfully configured and your account is now active. You may now sign in.')
            ->with('success', 'Your password has been successfully configured and your account is now active. You may now sign in.');
    }
}
