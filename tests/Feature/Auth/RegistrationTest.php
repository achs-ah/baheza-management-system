<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use DatabaseTransactions;

    /**
     * In Baheza BMS, public self-registration is strictly disabled.
     * All employee accounts must be provisioned by authorized managers (Boss or General Manager).
     */
    public function test_public_registration_screen_is_disabled(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(404);
    }

    public function test_public_registration_endpoint_is_disabled(): void
    {
        $response = $this->post('/register', [
            'name' => 'Emmanuel Mugisha',
            'email' => 'emmanuel.test@baheza.rw',
            'password' => 'SecurePass123!',
            'password_confirmation' => 'SecurePass123!',
        ]);

        $response->assertStatus(404);
        $this->assertGuest();
        $this->assertDatabaseMissing('users', [
            'email' => 'emmanuel.test@baheza.rw',
        ]);
    }
}
