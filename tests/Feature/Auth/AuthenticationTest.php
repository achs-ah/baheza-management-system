<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_using_the_login_screen(): void
    {
        $user = User::factory()->create([
            'email' => 'receiver.test@baheza.rw',
            'password' => bcrypt('BahezaPassword123!'),
            'is_active' => true,
        ]);
        $user->assignRole('Receiver');

        $response = $this->post('/login', [
            'email' => 'receiver.test@baheza.rw',
            'password' => 'BahezaPassword123!',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect('/dashboard');
    }

    public function test_incorrect_password_is_rejected(): void
    {
        $user = User::factory()->create([
            'email' => 'staff.test@baheza.rw',
            'password' => bcrypt('CorrectPassword123!'),
            'is_active' => true,
        ]);

        $response = $this->post('/login', [
            'email' => 'staff.test@baheza.rw',
            'password' => 'WrongPassword!',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors();
    }

    public function test_unknown_email_is_rejected(): void
    {
        $response = $this->post('/login', [
            'email' => 'nonexistent.user@baheza.rw',
            'password' => 'SomePassword123!',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors();
    }

    public function test_inactive_employees_cannot_log_in(): void
    {
        $user = User::factory()->create([
            'email' => 'inactive.staff@baheza.rw',
            'password' => bcrypt('ValidPassword123!'),
            'is_active' => false,
        ]);

        $response = $this->post('/login', [
            'email' => 'inactive.staff@baheza.rw',
            'password' => 'ValidPassword123!',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_login_redirects_to_the_correct_dashboard(): void
    {
        $user = User::factory()->create([
            'email' => 'supervisor.test@baheza.rw',
            'password' => bcrypt('ValidPassword123!'),
            'is_active' => true,
        ]);
        $user->assignRole('Supervisor');

        $response = $this->post('/login', [
            'email' => 'supervisor.test@baheza.rw',
            'password' => 'ValidPassword123!',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect('/dashboard');
    }

    public function test_repeated_failed_login_attempts_are_rate_limited(): void
    {
        $email = 'ratelimit.test@baheza.rw';

        // Attempt 5 failed logins (rate limit threshold is 5 per minute)
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', [
                'email' => $email,
                'password' => 'WrongPassword123!',
            ]);
        }

        // 6th attempt should trigger rate limiting (returns 429 or redirect with errors)
        $response = $this->post('/login', [
            'email' => $email,
            'password' => 'WrongPassword123!',
        ]);

        $this->assertTrue(in_array($response->status(), [429, 302]));

        if ($response->status() === 429) {
            $content = $response->getContent();
            $this->assertStringContainsStringIgnoringCase('Too Many Requests', $content);
        } else {
            $response->assertSessionHasErrors();
            $errors = session('errors')->get('email');
            $this->assertNotEmpty($errors);
            $this->assertStringContainsString('Too many login attempts', $errors[0]);
        }
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create([
            'is_active' => true,
        ]);

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }

    public function test_unauthenticated_users_are_redirected_to_login(): void
    {
        $response = $this->get('/dashboard');

        $response->assertRedirect('/login');
    }

    public function test_protected_pages_send_no_cache_headers_preventing_back_button_reopen(): void
    {
        $user = User::factory()->create([
            'is_active' => true,
        ]);
        $user->assignRole('Boss');

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertHeader('Cache-Control');
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $this->assertStringContainsString('no-cache', $response->headers->get('Cache-Control'));
    }

    public function test_public_registration_is_disabled(): void
    {
        // GET /register must not be accessible (404)
        $getResponse = $this->get('/register');
        $getResponse->assertStatus(404);

        // POST /register must not be accessible (404)
        $postResponse = $this->post('/register', [
            'name' => 'Unauthorized Register',
            'email' => 'unauth@baheza.rw',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);
        $postResponse->assertStatus(404);
    }
}
