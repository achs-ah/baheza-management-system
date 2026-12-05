<?php

namespace Tests\Feature\Authorization;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RolesAndPermissionsTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_the_six_official_roles_and_permissions_are_properly_seeded(): void
    {
        $officialRoles = [
            'Boss',
            'General Manager',
            'Supervisor',
            'Receiver',
            'Accountant',
            'Data Editor',
        ];

        foreach ($officialRoles as $roleName) {
            $this->assertDatabaseHas('roles', ['name' => $roleName, 'guard_name' => 'web']);
        }

        // Verify key official permissions exist
        $this->assertDatabaseHas('permissions', ['name' => 'dashboard.view']);
        $this->assertDatabaseHas('permissions', ['name' => 'employees.view']);
        $this->assertDatabaseHas('permissions', ['name' => 'employees.create']);
        $this->assertDatabaseHas('permissions', ['name' => 'employees.update']);
        $this->assertDatabaseHas('permissions', ['name' => 'employees.deactivate']);
        $this->assertDatabaseHas('permissions', ['name' => 'roles.assign']);
        $this->assertDatabaseHas('permissions', ['name' => 'payments.record']);
        $this->assertDatabaseHas('permissions', ['name' => 'deposits.verify']);
        $this->assertDatabaseHas('permissions', ['name' => 'payroll.sign']);
    }

    public function test_user_can_be_assigned_an_official_role(): void
    {
        $user = User::factory()->create();
        $user->assignRole('Receiver');

        $this->assertTrue($user->hasRole('Receiver'));
        $this->assertTrue($user->hasPermissionTo('payments.record'));
        $this->assertTrue($user->hasPermissionTo('deposits.record'));

        // Receiver cannot verify deposits or manage employees
        $this->assertFalse($user->hasPermissionTo('deposits.verify'));
        $this->assertFalse($user->hasPermissionTo('employees.create'));
    }

    public function test_boss_has_implicit_top_level_authority(): void
    {
        $boss = User::factory()->create();
        $boss->assignRole('Boss');

        $this->assertTrue($boss->can('employees.create'));
        $this->assertTrue($boss->can('roles.assign'));
        $this->assertTrue($boss->can('payroll.sign'));
        $this->assertTrue($boss->can('any.arbitrary.system.action'));
    }

    public function test_unauthorized_user_cannot_access_employee_management(): void
    {
        $receiver = User::factory()->create(['is_active' => true]);
        $receiver->assignRole('Receiver');

        // Receiver does not have employees.view permission
        $response = $this->actingAs($receiver)->get('/admin/users');

        $response->assertStatus(403);
    }

    public function test_authorized_general_manager_can_access_employee_management(): void
    {
        $gm = User::factory()->create(['is_active' => true]);
        $gm->assignRole('General Manager');

        $response = $this->actingAs($gm)->get('/admin/users');

        $response->assertStatus(200);
    }

    public function test_supervisor_cannot_access_employee_management(): void
    {
        $supervisor = User::factory()->create(['is_active' => true]);
        $supervisor->assignRole('Supervisor');

        $response = $this->actingAs($supervisor)->get('/admin/users');

        $response->assertStatus(403);
    }

    public function test_accountant_cannot_access_employee_management(): void
    {
        $accountant = User::factory()->create(['is_active' => true]);
        $accountant->assignRole('Accountant');

        $response = $this->actingAs($accountant)->get('/admin/users');

        $response->assertStatus(403);
    }

    public function test_data_editor_cannot_access_employee_management(): void
    {
        $editor = User::factory()->create(['is_active' => true]);
        $editor->assignRole('Data Editor');

        $response = $this->actingAs($editor)->get('/admin/users');

        $response->assertStatus(403);
    }
}
