<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the employee's personal profile.
     */
    public function show(Request $request): Response
    {
        $user = $request->user();

        $recentActivity = AuditLog::where('user_id', $user->id)
            ->latest('id')
            ->take(6)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'created_at' => $log->created_at?->diffForHumans() ?? 'recently',
            ]);

        return Inertia::render('Profile/Show', [
            'profile' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone_number' => $user->phone_number,
                'profile_photo_url' => $user->profile_photo_url,
                'is_active' => (bool) $user->is_active,
                'created_at' => $user->created_at?->toDateString(),
                'roles' => $user->roles->pluck('name'),
                'permissions' => $user->getAllPermissions()->pluck('name'),
                'locale' => $user->locale ?? 'en',
            ],
            'recentActivity' => $recentActivity,
        ]);
    }

    /**
     * Update permitted personal information.
     */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:25'],
        ]);

        $user->name = $validated['name'];
        $user->phone_number = $validated['phone_number'];
        $user->save();

        AuditLog::record(
            'profile.updated',
            "Employee [{$user->name}] updated their profile information.",
            'User',
            $user->id
        );

        return back()->with('success', 'Profile information updated successfully.');
    }

    /**
     * Update employee password securely.
     */
    public function updatePassword(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'confirmed', Password::default()],
        ]);

        $user->password = Hash::make($validated['password']);
        $user->save();

        AuditLog::record(
            'profile.password_changed',
            "Employee [{$user->name}] changed their account password.",
            'User',
            $user->id
        );

        return back()->with('success', 'Your password has been securely updated.');
    }

    /**
     * Upload or update employee profile photo.
     */
    public function updatePhoto(Request $request): RedirectResponse
    {
        $user = $request->user();

        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
        ]);

        // Delete old photo if existed
        if ($user->profile_photo_path) {
            Storage::disk('public')->delete($user->profile_photo_path);
        }

        $path = $request->file('photo')->store('profile-photos', 'public');
        $user->profile_photo_path = $path;
        $user->save();

        AuditLog::record(
            'profile.photo_updated',
            "Employee [{$user->name}] uploaded a new profile photo.",
            'User',
            $user->id
        );

        return back()->with('success', 'Profile photo updated successfully.');
    }

    /**
     * Delete employee profile photo.
     */
    public function deletePhoto(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->profile_photo_path) {
            Storage::disk('public')->delete($user->profile_photo_path);
            $user->profile_photo_path = null;
            $user->save();

            AuditLog::record(
                'profile.photo_removed',
                "Employee [{$user->name}] removed their profile photo.",
                'User',
                $user->id
            );
        }

        return back()->with('success', 'Profile photo removed.');
    }
}
