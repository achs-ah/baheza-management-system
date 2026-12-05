<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class MidSessionDeactivationTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_deactivated_logged_in_employee_is_immediately_cut_off_from_existing_session(): void
    {
        // 1. Create active employee (Receiver)
        $employee = User::factory()->create([
            'name' => 'Jean Pierre',
            'email' => 'jean.pierre@baheza.rw',
            'is_active' => true,
        ]);
        $employee->assignRole('Receiver');

        // 2. The employee is logged in and accesses the dashboard
        $responseBefore = $this->actingAs($employee)->get('/dashboard');
        $responseBefore->assertStatus(200);

        // 3. An administrator deactivates this employee in the background
        $employee->is_active = false;
        $employee->save();

        // 4. Employee makes a subsequent authenticated request using their existing session
        $responseAfter = $this->actingAs($employee)->get('/dashboard');

        // 5. Subsequent request must be rejected and redirected to login with deactivation message
        $responseAfter->assertRedirect('/login');
        $responseAfter->assertSessionHasErrors('email');
        $errors = session('errors')->get('email');
        $this->assertStringContainsString('deactivated', $errors[0]);

        // 6. User is logged out and cannot access protected routes
        $this->assertGuest();
    }

    public function test_deactivated_employee_cannot_perform_actions_through_session(): void
    {
        $employee = User::factory()->create([
            'name' => 'Data Clerk',
            'email' => 'clerk@baheza.rw',
            'is_active' => true,
        ]);
        $employee->assignRole('Data Editor');

        // Deactivate employee
        $employee->is_active = false;
        $employee->save();

        // Attempt action with actingAs
        $response = $this->actingAs($employee)->get('/dashboard');

        $response->assertRedirect('/login');
        $this->assertGuest();
    }
}
