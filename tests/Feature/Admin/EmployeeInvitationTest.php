<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use App\Models\EmployeeInvitation;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class EmployeeInvitationTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_boss_can_invite_employee_with_any_official_role(): void
    {
        Mail::fake();

        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $rolesToTest = ['Boss', 'General Manager', 'Supervisor', 'Receiver', 'Accountant', 'Data Editor'];

        foreach ($rolesToTest as $index => $roleName) {
            $email = "invitee.{$index}@baheza.rw";

            $response = $this->actingAs($boss)->post('/admin/users', [
                'name' => "Staff {$roleName}",
                'email' => $email,
                'phone_number' => '078800000' . $index,
                'roles' => [$roleName],
            ]);

            $response->assertRedirect(route('admin.invitations.index'));

            $user = User::where('email', $email)->first();
            $this->assertNotNull($user);
            $this->assertFalse($user->is_active);
            $this->assertTrue($user->hasRole($roleName));

            $this->assertDatabaseHas('employee_invitations', [
                'user_id' => $user->id,
                'email' => $email,
                'role' => $roleName,
                'status' => 'pending',
                'invited_by' => $boss->id,
            ]);
        }
    }

    public function test_general_manager_can_invite_permitted_roles(): void
    {
        Mail::fake();

        $gm = User::factory()->create(['is_active' => true]);
        $gm->assignRole('General Manager');

        $permittedRoles = ['Supervisor', 'Receiver', 'Accountant', 'Data Editor'];

        foreach ($permittedRoles as $index => $roleName) {
            $email = "gm.invitee.{$index}@baheza.rw";

            $response = $this->actingAs($gm)->post('/admin/users', [
                'name' => "Staff {$roleName}",
                'email' => $email,
                'phone_number' => '078900000' . $index,
                'roles' => [$roleName],
            ]);

            $response->assertRedirect(route('admin.invitations.index'));

            $user = User::where('email', $email)->first();
            $this->assertNotNull($user);
            $this->assertFalse($user->is_active);
            $this->assertTrue($user->hasRole($roleName));
        }
    }

    public function test_general_manager_cannot_invite_boss_or_general_manager(): void
    {
        Mail::fake();

        $gm = User::factory()->create(['is_active' => true]);
        $gm->assignRole('General Manager');

        // Attempting to invite a Boss
        $resp1 = $this->actingAs($gm)->post('/admin/users', [
            'name' => 'Forbidden Boss Invitee',
            'email' => 'gm.forbidden.boss@baheza.rw',
            'roles' => ['Boss'],
        ]);
        $resp1->assertStatus(403);

        // Attempting to invite a General Manager
        $resp2 = $this->actingAs($gm)->post('/admin/users', [
            'name' => 'Forbidden GM Invitee',
            'email' => 'gm.forbidden.gm@baheza.rw',
            'roles' => ['General Manager'],
        ]);
        $resp2->assertStatus(403);

        $this->assertDatabaseMissing('users', ['email' => 'gm.forbidden.boss@baheza.rw']);
        $this->assertDatabaseMissing('users', ['email' => 'gm.forbidden.gm@baheza.rw']);
    }

    public function test_other_roles_cannot_invite_employees(): void
    {
        Mail::fake();

        $subordinateRoles = ['Supervisor', 'Receiver', 'Accountant', 'Data Editor'];

        foreach ($subordinateRoles as $roleName) {
            $user = User::factory()->create(['is_active' => true]);
            $user->assignRole($roleName);

            $response = $this->actingAs($user)->post('/admin/users', [
                'name' => 'Unauthorized Attempt',
                'email' => "unauthorized.by.{$roleName}@baheza.rw",
                'roles' => ['Receiver'],
            ]);

            $response->assertStatus(403);
        }
    }

    public function test_invitation_token_is_hashed_and_plain_token_is_never_stored_in_database(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create(['is_active' => false]);
        $user->assignRole('Supervisor');

        $result = EmployeeInvitation::createInvitation($user, 'Supervisor', $boss);
        $invitation = $result['invitation'];
        $plainToken = $result['plain_token'];

        // Token hash is 64 hex characters (SHA-256)
        $this->assertEquals(64, strlen($invitation->token_hash));
        $this->assertEquals(hash('sha256', $plainToken), $invitation->token_hash);

        // Plain token is NEVER stored in database
        $this->assertDatabaseMissing('employee_invitations', [
            'token_hash' => $plainToken,
        ]);
    }

    public function test_employee_can_accept_invitation_and_set_password(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create([
            'email' => 'new.employee@baheza.rw',
            'is_active' => false,
        ]);
        $user->assignRole('Supervisor');

        $result = EmployeeInvitation::createInvitation($user, 'Supervisor', $boss);
        $plainToken = $result['plain_token'];

        // 1. Visit acceptance page
        $acceptPage = $this->get("/invitations/{$plainToken}");
        $acceptPage->assertStatus(200);

        // 2. Submit new password
        $submit = $this->post("/invitations/{$plainToken}", [
            'password' => 'SafeKigali2026!',
            'password_confirmation' => 'SafeKigali2026!',
        ]);

        $submit->assertRedirect('/login');
        $submit->assertSessionHas('status');

        // 3. User is now active with hashed password
        $user->refresh();
        $this->assertTrue($user->is_active);
        $this->assertTrue(Hash::check('SafeKigali2026!', $user->password));

        // 4. Invitation record is marked accepted
        $this->assertDatabaseHas('employee_invitations', [
            'user_id' => $user->id,
            'status' => 'accepted',
        ]);

        // 5. Audit log recorded
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'invitation.accepted',
            'entity_id' => $user->id,
        ]);

        // 6. User can now authenticate
        $loginResponse = $this->post('/login', [
            'email' => 'new.employee@baheza.rw',
            'password' => 'SafeKigali2026!',
        ]);
        $loginResponse->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
    }

    public function test_expired_invitation_cannot_be_accepted(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create(['is_active' => false]);
        $user->assignRole('Receiver');

        $result = EmployeeInvitation::createInvitation($user, 'Receiver', $boss);
        $invitation = $result['invitation'];
        $plainToken = $result['plain_token'];

        // Expire the invitation
        $invitation->update(['expires_at' => now()->subHour()]);

        // Visit acceptance page
        $response = $this->get("/invitations/{$plainToken}");
        $response->assertStatus(410);

        // Submit password attempt
        $submit = $this->post("/invitations/{$plainToken}", [
            'password' => 'SafePass2026!',
            'password_confirmation' => 'SafePass2026!',
        ]);
        $submit->assertStatus(410);

        $user->refresh();
        $this->assertFalse($user->is_active);
    }

    public function test_cancelled_invitation_cannot_be_accepted(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create(['is_active' => false]);
        $user->assignRole('Receiver');

        $result = EmployeeInvitation::createInvitation($user, 'Receiver', $boss);
        $invitation = $result['invitation'];
        $plainToken = $result['plain_token'];

        // Cancel the invitation
        $invitation->cancel();

        $response = $this->get("/invitations/{$plainToken}");
        $response->assertStatus(410);

        $submit = $this->post("/invitations/{$plainToken}", [
            'password' => 'SafePass2026!',
            'password_confirmation' => 'SafePass2026!',
        ]);
        $submit->assertStatus(410);

        $user->refresh();
        $this->assertFalse($user->is_active);
    }

    public function test_accepted_invitation_cannot_be_reused(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create(['is_active' => false]);
        $user->assignRole('Receiver');

        $result = EmployeeInvitation::createInvitation($user, 'Receiver', $boss);
        $plainToken = $result['plain_token'];

        // Accept once
        $this->post("/invitations/{$plainToken}", [
            'password' => 'SafePass2026!',
            'password_confirmation' => 'SafePass2026!',
        ]);

        // Attempt reuse with different password
        $reuse = $this->post("/invitations/{$plainToken}", [
            'password' => 'AnotherPass2026!',
            'password_confirmation' => 'AnotherPass2026!',
        ]);
        $reuse->assertStatus(410);
    }

    public function test_resending_invitation_invalidates_previous_token(): void
    {
        Mail::fake();

        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create(['is_active' => false]);
        $user->assignRole('Accountant');

        $result = EmployeeInvitation::createInvitation($user, 'Accountant', $boss);
        $oldInvitation = $result['invitation'];
        $oldToken = $result['plain_token'];

        // Manager resends invitation
        $resendResponse = $this->actingAs($boss)->post("/admin/invitations/{$oldInvitation->id}/resend");
        $resendResponse->assertRedirect();
        $resendResponse->assertSessionHas('success');

        // Old invitation is now marked cancelled
        $oldInvitation->refresh();
        $this->assertEquals('cancelled', $oldInvitation->status);

        // Old token is rejected
        $oldAttempt = $this->get("/invitations/{$oldToken}");
        $oldAttempt->assertStatus(410);

        // New invitation exists and is pending
        $newInvitation = EmployeeInvitation::where('user_id', $user->id)
            ->where('status', 'pending')
            ->first();
        $this->assertNotNull($newInvitation);
        $this->assertNotEquals($oldInvitation->token_hash, $newInvitation->token_hash);

        // Audit log records invitation.resent
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'invitation.resent',
            'entity_id' => $newInvitation->id,
        ]);
    }

    public function test_manager_can_cancel_invitation(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $user = User::factory()->create(['is_active' => false]);
        $user->assignRole('Data Editor');

        $result = EmployeeInvitation::createInvitation($user, 'Data Editor', $boss);
        $invitation = $result['invitation'];
        $plainToken = $result['plain_token'];

        $cancelResponse = $this->actingAs($boss)->post("/admin/invitations/{$invitation->id}/cancel");
        $cancelResponse->assertRedirect();
        $cancelResponse->assertSessionHas('success');

        $invitation->refresh();
        $this->assertEquals('cancelled', $invitation->status);
        $this->assertNotNull($invitation->cancelled_at);

        // Token no longer works
        $attempt = $this->get("/invitations/{$plainToken}");
        $attempt->assertStatus(410);

        // Audit log records invitation.cancelled
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'invitation.cancelled',
            'entity_id' => $invitation->id,
        ]);
    }
}
