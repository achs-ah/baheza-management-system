<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Notifications\EmployeeInvitedNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    /**
     * Official Baheza employee roles.
     */
    public const OFFICIAL_ROLES = [
        'Boss',
        'General Manager',
        'Supervisor',
        'Receiver',
        'Accountant',
        'Data Editor',
    ];

    /**
     * Roles that General Manager is authorized to assign.
     * General Manager cannot appoint a Boss or another General Manager.
     */
    public const GM_ASSIGNABLE_ROLES = [
        'Supervisor',
        'Receiver',
        'Accountant',
        'Data Editor',
    ];

    /**
     * Display a listing of employees with roles and status.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('employees.view');

        $search = $request->input('search');
        $roleFilter = $request->input('role');
        $statusFilter = $request->input('status');

        $users = User::with('roles')
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($roleFilter, function ($query, $roleFilter) {
                $query->role($roleFilter);
            })
            ->when($statusFilter !== null && $statusFilter !== '', function ($query) use ($statusFilter) {
                $query->where('is_active', (bool) $statusFilter);
            })
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        $roles = Role::whereIn('name', self::OFFICIAL_ROLES)->pluck('name');

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'roles' => $roles,
            'filters' => [
                'search' => $search,
                'role' => $roleFilter,
                'status' => $statusFilter,
            ],
            'canManageRoles' => $request->user()->can('roles.assign'),
            'canCreate' => $request->user()->can('employees.create'),
            'isBoss' => $request->user()->hasRole('Boss'),
        ]);
    }

    /**
     * Show the form for creating a new employee.
     */
    public function create(Request $request): Response
    {
        Gate::authorize('employees.create');
        Gate::authorize('roles.assign');

        $currentUser = $request->user();
        $allowedRoleNames = $currentUser->hasRole('Boss')
            ? self::OFFICIAL_ROLES
            : self::GM_ASSIGNABLE_ROLES;

        $roles = Role::whereIn('name', $allowedRoleNames)
            ->with('permissions')
            ->get()
            ->map(fn ($role) => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name'),
            ]);

        return Inertia::render('Admin/Users/Create', [
            'roles' => $roles,
            'isBoss' => $currentUser->hasRole('Boss'),
        ]);
    }

    /**
     * Store a newly created employee and issue a secure invitation.
     */
    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('employees.create');
        Gate::authorize('roles.assign');

        $currentUser = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone_number' => ['nullable', 'string', 'max:25'],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', Rule::in(self::OFFICIAL_ROLES)],
        ]);

        // Security check: Only Boss can appoint a Boss or General Manager
        if (! $currentUser->hasRole('Boss')) {
            $restrictedRoles = ['Boss', 'General Manager'];
            if (array_intersect($restrictedRoles, $validated['roles'])) {
                abort(403, 'General Managers cannot appoint a Boss or General Manager.');
            }
        }

        // Create inactive employee account with temporary unguessable password hash
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone_number' => $validated['phone_number'] ?? null,
            'password' => Hash::make(\Illuminate\Support\Str::random(40)),
            'is_active' => false,
        ]);

        $user->syncRoles($validated['roles']);

        // Generate single-use secure invitation token
        $result = \App\Models\EmployeeInvitation::createInvitation($user, $validated['roles'][0], $currentUser);
        $invitation = $result['invitation'];
        $plainToken = $result['plain_token'];

        $activationUrl = route('invitations.accept', ['token' => $plainToken]);

        // Dispatch invitation email via configured mailer
        try {
            \Illuminate\Support\Facades\Mail::to($user->email)->send(
                new \App\Mail\EmployeeInvitationMail(
                    $user,
                    $invitation,
                    $activationUrl,
                    $currentUser->name,
                    $validated['roles'][0]
                )
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Could not send invitation email to {$user->email}: ".$e->getMessage());
        }

        // Record audit trail
        AuditLog::record(
            'employee.invited',
            "Employee [{$user->name}] ({$user->email}) invited with role [{$validated['roles'][0]}] by [{$currentUser->name}]. Account is pending password creation.",
            'User',
            $user->id
        );
        // Notify all Boss accounts when a General Manager invites an employee.
if ($currentUser->hasRole('General Manager')) {
    User::role('Boss')->get()->each(function (User $boss) use ($user, $validated, $currentUser) {
        $boss->notify(new EmployeeInvitedNotification(
            $user->name,
            $validated['roles'][0],
            $currentUser->name
        ));
    });
}

        return redirect()->route('admin.invitations.index')
            ->with('success', "Employee invitation generated and dispatched to [{$user->email}].");
    }

    /**
     * Show the form for editing the specified employee.
     */
    public function edit(Request $request, User $user): Response
    {
        Gate::authorize('employees.update');

        $currentUser = $request->user();

        // Security check: GM cannot edit Boss or another General Manager
        if (! $currentUser->hasRole('Boss') && ($user->hasRole('Boss') || $user->hasRole('General Manager'))) {
            abort(403, 'General Managers cannot modify Boss or General Manager accounts.');
        }

        $user->load('roles.permissions');

        $allowedRoleNames = $currentUser->hasRole('Boss')
            ? self::OFFICIAL_ROLES
            : self::GM_ASSIGNABLE_ROLES;

        $roles = Role::whereIn('name', $allowedRoleNames)
            ->with('permissions')
            ->get()
            ->map(fn ($role) => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name'),
            ]);

        return Inertia::render('Admin/Users/Edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone_number' => $user->phone_number,
                'is_active' => (bool) $user->is_active,
                'roles' => $user->roles->pluck('name'),
                'permissions' => $user->getAllPermissions()->pluck('name'),
            ],
            'roles' => $roles,
            'isBoss' => $currentUser->hasRole('Boss'),
            'isSelf' => $currentUser->id === $user->id,
        ]);
    }

    /**
     * Update the specified employee in storage.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('employees.update');
        Gate::authorize('roles.assign');

        $currentUser = $request->user();

        // Security check: GM cannot edit Boss or another General Manager
        if (! $currentUser->hasRole('Boss') && ($user->hasRole('Boss') || $user->hasRole('General Manager'))) {
            abort(403, 'General Managers cannot modify Boss or General Manager accounts.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone_number' => ['nullable', 'string', 'max:25'],
            'password' => ['nullable', 'string', Password::default()],
            'is_active' => ['required', 'boolean'],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', Rule::in(self::OFFICIAL_ROLES)],
        ]);

        // Security check: Employee cannot deactivate their own account
        if ($currentUser->id === $user->id && ! $validated['is_active']) {
            return back()->with('error', 'You cannot deactivate your own account.');
        }

        // Security check: Only Boss can assign Boss or General Manager role
        if (! $currentUser->hasRole('Boss')) {
            $restrictedRoles = ['Boss', 'General Manager'];
            if (array_intersect($restrictedRoles, $validated['roles'])) {
                abort(403, 'General Managers cannot appoint a Boss or General Manager.');
            }
        }

        // Security check: Managers cannot revoke their own managerial role
        if ($currentUser->id === $user->id) {
            $currentRoles = $currentUser->roles->pluck('name')->toArray();
            $managerialRoles = array_intersect(['Boss', 'General Manager'], $currentRoles);
            if (! empty($managerialRoles) && ! array_intersect($managerialRoles, $validated['roles'])) {
                return back()->with('error', 'You cannot revoke your own managerial role.');
            }
        }

        $statusChanged = $user->is_active !== $validated['is_active'];

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->phone_number = $validated['phone_number'] ?? null;
        $user->is_active = $validated['is_active'];

        if (! empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();
        $user->syncRoles($validated['roles']);

        // Mid-session cutoff: If deactivated, immediately purge all active sessions for this user
        if (! $user->is_active) {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        // Audit logging
        AuditLog::record(
            'employee.updated',
            "Employee [{$user->name}] updated. Roles: ".implode(', ', $validated['roles']).", Status: ".($user->is_active ? 'Active' : 'Deactivated'),
            'User',
            $user->id
        );

        if ($statusChanged) {
            AuditLog::record(
                'employee.status_changed',
                "Employee [{$user->name}] status changed to ".($user->is_active ? 'Active' : 'Deactivated')." by [{$currentUser->name}]",
                'User',
                $user->id
            );
        }

        return redirect()->route('admin.users.index')
            ->with('success', "Employee [{$user->name}] updated successfully.");
    }

    /**
     * Toggle the active status of an employee.
     */
    public function toggleStatus(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('employees.deactivate');

        $currentUser = $request->user();

        // Cannot toggle self
        if ($currentUser->id === $user->id) {
            return back()->with('error', 'You cannot deactivate your own account.');
        }

        // GM cannot modify Boss or another General Manager
        if (! $currentUser->hasRole('Boss') && ($user->hasRole('Boss') || $user->hasRole('General Manager'))) {
            abort(403, 'General Managers cannot modify Boss or General Manager accounts.');
        }

        $newStatus = ! $user->is_active;
        $user->is_active = $newStatus;
        $user->save();

        if (! $newStatus) {
            // Immediately invalidate sessions for deactivated employee
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        AuditLog::record(
            'employee.status_changed',
            "Employee [{$user->name}] status changed to ".($newStatus ? 'Active' : 'Deactivated')." by [{$currentUser->name}]",
            'User',
            $user->id
        );

        $statusLabel = $newStatus ? 'reactivated' : 'deactivated';

        return back()->with('success', "Employee [{$user->name}] has been successfully {$statusLabel}.");
    }

    /**
     * Deactivate an employee and preserve financial and operational records.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('employees.deactivate');

        $currentUser = $request->user();

        // Prevent self-deletion / deactivation
        if ($currentUser->id === $user->id) {
            return back()->with('error', 'You cannot deactivate or remove your own account.');
        }

        // Protect Boss
        if ($user->hasRole('Boss')) {
            return back()->with('error', 'The Boss account cannot be deactivated or removed.');
        }

        // GM cannot delete or deactivate another General Manager
        if (! $currentUser->hasRole('Boss') && $user->hasRole('General Manager')) {
            abort(403, 'General Managers cannot modify or remove another General Manager account.');
        }

        // Check if user has associated financial or operational history
        $hasFinancialRecords = $user->paymentsRecorded()->exists()
            || $user->deposits()->exists()
            || $user->debts()->exists()
            || $user->assignments()->exists();

        // Always prioritize account deactivation to preserve financial and operational integrity
        $user->is_active = false;
        $user->save();

        // Invalidate all active sessions for this employee
        DB::table('sessions')->where('user_id', $user->id)->delete();

        AuditLog::record(
            'employee.deactivated',
            "Employee [{$user->name}] was deactivated by [{$currentUser->name}]. Financial and operational history preserved.",
            'User',
            $user->id
        );

        return redirect()->route('admin.users.index')
            ->with('success', "Employee [{$user->name}] account has been deactivated. All financial and historical records have been safely preserved.");
    }
}
