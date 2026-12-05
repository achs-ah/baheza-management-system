<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\EmployeeInvitationMail;
use App\Models\AuditLog;
use App\Models\EmployeeInvitation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class InvitationController extends Controller
{
    /**
     * Display a listing of invitations.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('employees.view');

        $search = $request->input('search');
        $status = $request->input('status');
        $role = $request->input('role');

        $invitations = EmployeeInvitation::with(['user', 'inviter'])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('email', 'like', "%{$search}%")
                      ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($status, function ($query, $status) {
                if ($status === 'expired') {
                    $query->where(function ($q) {
                        $q->where('status', 'expired')
                          ->orWhere(fn ($sq) => $sq->where('status', 'pending')->where('expires_at', '<', now()));
                    });
                } else {
                    $query->where('status', $status);
                }
            })
            ->when($role, function ($query, $role) {
                $query->where('role', $role);
            })
            ->latest('id')
            ->paginate(12)
            ->withQueryString();

        // Stats summary
        $stats = [
            'total' => EmployeeInvitation::count(),
            'pending' => EmployeeInvitation::where('status', 'pending')->where('expires_at', '>', now())->count(),
            'accepted' => EmployeeInvitation::where('status', 'accepted')->count(),
            'expired' => EmployeeInvitation::where('status', 'expired')
                ->orWhere(fn ($q) => $q->where('status', 'pending')->where('expires_at', '<=', now()))
                ->count(),
            'cancelled' => EmployeeInvitation::where('status', 'cancelled')->count(),
        ];

        return Inertia::render('Admin/Invitations/Index', [
            'invitations' => $invitations,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'role' => $role,
            ],
            'roles' => UserController::OFFICIAL_ROLES,
            'isBoss' => $request->user()->hasRole('Boss'),
            'canInvite' => $request->user()->can('employees.create'),
        ]);
    }

    /**
     * Resend an invitation with a fresh token.
     */
    public function resend(Request $request, EmployeeInvitation $invitation): RedirectResponse
    {
        Gate::authorize('employees.create');

        $currentUser = $request->user();

        // GM cannot resend or manage invitations for Boss or another GM
        if (! $currentUser->hasRole('Boss') && in_array($invitation->role, ['Boss', 'General Manager'])) {
            abort(403, 'General Managers cannot manage Boss or General Manager invitations.');
        }

        if ($invitation->status === 'accepted') {
            return back()->with('error', 'This employee has already accepted their invitation and configured their account.');
        }

        $user = $invitation->user;

        // Invalidate old invitation and generate new token
        $result = EmployeeInvitation::createInvitation($user, $invitation->role, $currentUser);
        $newInvitation = $result['invitation'];
        $plainToken = $result['plain_token'];

        $activationUrl = route('invitations.accept', ['token' => $plainToken]);

        try {
            Mail::to($user->email)->send(
                new EmployeeInvitationMail(
                    $user,
                    $newInvitation,
                    $activationUrl,
                    $currentUser->name,
                    $invitation->role
                )
            );
        } catch (\Throwable $e) {
            Log::warning("Could not dispatch invitation email to {$user->email}: ".$e->getMessage());
        }

        AuditLog::record(
            'invitation.resent',
            "Invitation resent to [{$user->name}] ({$user->email}) with role [{$invitation->role}] by [{$currentUser->name}]. Previous token invalidated.",
            'EmployeeInvitation',
            $newInvitation->id
        );

        return back()->with('success', "A fresh invitation has been generated and dispatched to {$user->email}.");
    }

    /**
     * Cancel a pending invitation.
     */
    public function cancel(Request $request, EmployeeInvitation $invitation): RedirectResponse
    {
        Gate::authorize('employees.deactivate');

        $currentUser = $request->user();

        // GM cannot cancel Boss or GM invitations
        if (! $currentUser->hasRole('Boss') && in_array($invitation->role, ['Boss', 'General Manager'])) {
            abort(403, 'General Managers cannot cancel Boss or General Manager invitations.');
        }

        if ($invitation->status === 'accepted') {
            return back()->with('error', 'Cannot cancel an already accepted invitation.');
        }

        $invitation->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        AuditLog::record(
            'invitation.cancelled',
            "Invitation for [{$invitation->user->name}] ({$invitation->email}) cancelled by [{$currentUser->name}].",
            'EmployeeInvitation',
            $invitation->id
        );

        return back()->with('success', "Invitation for {$invitation->email} has been cancelled.");
    }
}
