<?php

namespace Tests\Feature\Localization;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class LanguageTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_default_locale_is_kinyarwanda(): void
    {
        $response = $this->get('/login');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->has('locale')
            ->where('locale', 'rw')
        );
    }

    public function test_guest_can_switch_locale_to_kinyarwanda(): void
    {
        $response = $this->post('/locale', [
            'locale' => 'rw',
        ]);

        $response->assertRedirect();
        $this->assertEquals('rw', session('locale'));
    }

    public function test_authenticated_user_switch_persists_to_session_and_user_profile(): void
    {
        $user = User::factory()->create([
            'is_active' => true,
            'locale' => 'en',
        ]);
        $user->assignRole('Boss');

        // Switch to Kinyarwanda
        $response = $this->actingAs($user)->post('/locale', [
            'locale' => 'rw',
        ]);

        $response->assertRedirect();
        $this->assertEquals('rw', session('locale'));

        $user->refresh();
        $this->assertEquals('rw', $user->locale);

        // Subsequent Inertia request shares 'rw'
        $dashResponse = $this->actingAs($user)->get('/dashboard');
        $dashResponse->assertInertia(fn ($page) => $page
            ->where('locale', 'rw')
        );

        // Switch back to English
        $responseEn = $this->actingAs($user)->post('/locale', [
            'locale' => 'en',
        ]);
        $responseEn->assertRedirect();
        $this->assertEquals('en', session('locale'));

        $user->refresh();
        $this->assertEquals('en', $user->locale);
    }

    public function test_invalid_locale_code_is_rejected(): void
    {
        $response = $this->post('/locale', [
            'locale' => 'es',
        ]);

        $response->assertSessionHasErrors('locale');
        $this->assertNotEquals('es', session('locale'));
    }
}
