<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use App\Models\EmployeeInvitation;
use App\Models\Household;
use App\Models\Payment;
use App\Models\Sector;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_boss_can_create_employee_accounts(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $response = $this->actingAs($boss)->post('/admin/users', [
            'name' => 'Eric Nshimiyimana',
            'email' => 'eric.nshimi@baheza.rw',
            'phone_number' => '0788111222',
            'roles' => ['Supervisor'],
        ]);

        $response->assertRedirect('/admin/invitations');
        $this->assertDatabaseHas('users', [
            'email' => 'eric.nshimi@baheza.rw',
            'is_active' => false,
        ]);

        $created = User::where('email', 'eric.nshimi@baheza.rw')->first();
        $this->assertTrue($created->hasRole('Supervisor'));

        // Verify pending invitation record exists
        $this->assertDatabaseHas('employee_invitations', [
            'user_id' => $created->id,
            'email' => 'eric.nshimi@baheza.rw',
            'role' => 'Supervisor',
            'status' => 'pending',
        ]);

        // Verify audit log recorded
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'employee.invited',
            'entity_id' => $created->id,
        ]);
    }

    public function test_general_manager_can_create_employee_accounts(): void
    {
        $gm = User::factory()->create(['is_active' => true]);
        $gm->assignRole('General Manager');

        $response = $this->actingAs($gm)->post('/admin/users', [
            'name' => 'Alice Umutoni',
            'email' => 'alice.umutoni@baheza.rw',
            'phone_number' => '0788333444',
            'roles' => ['Receiver'],
        ]);

        $response->assertRedirect('/admin/invitations');
        $this->assertDatabaseHas('users', [
            'email' => 'alice.umutoni@baheza.rw',
            'is_active' => false,
        ]);

        $created = User::where('email', 'alice.umutoni@baheza.rw')->first();
        $this->assertTrue($created->hasRole('Receiver'));

        $this->assertDatabaseHas('employee_invitations', [
            'user_id' => $created->id,
            'email' => 'alice.umutoni@baheza.rw',
            'role' => 'Receiver',
            'status' => 'pending',
        ]);
    }

    public function test_general_manager_cannot_create_boss_or_general_manager_accounts(): void
    {
        $gm = User::factory()->create(['is_active' => true]);
        $gm->assignRole('General Manager');

        // Attempt to create a Boss
        $response1 = $this->actingAs($gm)->post('/admin/users', [
            'name' => 'Unauthorized Boss',
            'email' => 'unauth.boss@baheza.rw',
            'roles' => ['Boss'],
        ]);
        $response1->assertStatus(403);

        // Attempt to create another General Manager
        $response2 = $this->actingAs($gm)->post('/admin/users', [
            'name' => 'Unauthorized GM',
            'email' => 'unauth.gm@baheza.rw',
            'roles' => ['General Manager'],
        ]);
        $response2->assertStatus(403);
    }

    public function test_other_roles_cannot_create_unauthorized_accounts(): void
    {
        $supervisor = User::factory()->create(['is_active' => true]);
        $supervisor->assignRole('Supervisor');

        $response = $this->actingAs($supervisor)->post('/admin/users', [
            'name' => 'Unauthorized User',
            'email' => 'unauth.sub@baheza.rw',
            'roles' => ['Receiver'],
        ]);

        $response->assertStatus(403);
    }

    public function test_employee_receives_the_correct_role(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $this->actingAs($boss)->post('/admin/users', [
            'name' => 'Accountant Staff',
            'email' => 'accountant.test@baheza.rw',
            'roles' => ['Accountant'],
        ]);

        $accountant = User::where('email', 'accountant.test@baheza.rw')->first();
        $this->assertNotNull($accountant);
        $this->assertTrue($accountant->hasRole('Accountant'));
        $this->assertFalse($accountant->hasRole('Boss'));
        $this->assertFalse($accountant->hasRole('Receiver'));
    }

    public function test_duplicate_email_is_rejected(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        User::factory()->create([
            'email' => 'existing.employee@baheza.rw',
            'is_active' => true,
        ]);

        $response = $this->actingAs($boss)->post('/admin/users', [
            'name' => 'Duplicate Email Staff',
            'email' => 'existing.employee@baheza.rw',
            'roles' => ['Receiver'],
        ]);

        $response->assertSessionHasErrors('email');
    }

    public function test_new_accounts_have_intended_initial_status(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        // Accounts created via invitation flow must start with is_active = false
        $this->actingAs($boss)->post('/admin/users', [
            'name' => 'Initial Inactive Staff',
            'email' => 'init.inactive@baheza.rw',
            'roles' => ['Data Editor'],
        ]);

        $created = User::where('email', 'init.inactive@baheza.rw')->first();
        $this->assertNotNull($created);
        $this->assertFalse($created->is_active);
    }

    public function test_authorized_managers_can_reactivate_accounts(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $inactiveUser = User::factory()->create(['is_active' => false]);
        $inactiveUser->assignRole('Receiver');

        // Toggle status
        $response = $this->actingAs($boss)->patch("/admin/users/{$inactiveUser->id}/toggle-status");
        $response->assertRedirect();

        $inactiveUser->refresh();
        $this->assertTrue($inactiveUser->is_active);

        // Verify audit log
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'employee.status_changed',
            'entity_id' => $inactiveUser->id,
        ]);
    }

    public function test_employees_cannot_deactivate_themselves(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        // Boss tries to deactivate self via update
        $response = $this->actingAs($boss)->put("/admin/users/{$boss->id}", [
            'name' => $boss->name,
            'email' => $boss->email,
            'is_active' => false,
            'roles' => ['Boss'],
        ]);

        $response->assertSessionHas('error');
        $boss->refresh();
        $this->assertTrue($boss->is_active);

        // Boss tries to toggle status on self
        $toggleResponse = $this->actingAs($boss)->patch("/admin/users/{$boss->id}/toggle-status");
        $toggleResponse->assertSessionHas('error');
        $boss->refresh();
        $this->assertTrue($boss->is_active);
    }

    public function test_financial_history_remains_when_an_employee_is_deactivated(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $receiver = User::factory()->create(['is_active' => true]);
        $receiver->assignRole('Receiver');

        $sector = Sector::firstOrCreate(['code' => 'TEST-KCK'], ['name' => 'Kicukiro Test', 'is_active' => true]);
        $cell = \App\Models\Cell::firstOrCreate(['name' => 'Test Cell', 'sector_id' => $sector->id], ['is_active' => true]);
        $village = \App\Models\Village::firstOrCreate(['name' => 'Test Village', 'cell_id' => $cell->id], ['is_active' => true]);
        $household = Household::create([
            'house_code' => 'TST-001',
            'customer_name' => 'Test Customer',
            'phone_number' => '0780000000',
            'sector_id' => $sector->id,
            'cell_id' => $cell->id,
            'village_id' => $village->id,
            'monthly_fee' => 3000,
            'status' => 'active',
        ]);

        // Record payment associated with receiver
        $payment = Payment::create([
            'household_id' => $household->id,
            'receiver_id' => $receiver->id,
            'amount' => 3000,
            'payment_method' => 'cash',
            'payment_date' => now()->toDateString(),
            'is_verified' => true,
        ]);

        // Boss calls delete / deactivate on receiver
        $response = $this->actingAs($boss)->delete("/admin/users/{$receiver->id}");
        $response->assertRedirect('/admin/users');

        // Receiver is NOT deleted from DB; they are deactivated to preserve financial integrity
        $this->assertDatabaseHas('users', [
            'id' => $receiver->id,
            'is_active' => false,
        ]);

        // Payment record remains intact!
        $this->assertDatabaseHas('payments', [
            'id' => $payment->id,
            'receiver_id' => $receiver->id,
            'amount' => 3000,
        ]);
    }
}
