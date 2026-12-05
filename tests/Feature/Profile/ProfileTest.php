<?php

namespace Tests\Feature\Profile;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_unauthenticated_user_cannot_access_profile(): void
    {
        $response = $this->get('/profile');
        $response->assertRedirect('/login');
    }

    public function test_employee_can_view_own_profile(): void
    {
        $user = User::factory()->create([
            'name' => 'Jean Damascene',
            'email' => 'jean.d@baheza.rw',
            'phone_number' => '0788334455',
            'is_active' => true,
        ]);
        $user->assignRole('Supervisor');

        $response = $this->actingAs($user)->get('/profile');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Profile/Show')
            ->has('profile')
            ->where('profile.name', 'Jean Damascene')
            ->where('profile.email', 'jean.d@baheza.rw')
            ->where('profile.phone_number', '0788334455')
            ->has('recentActivity')
        );
    }

    public function test_employee_can_update_permitted_profile_fields(): void
    {
        $user = User::factory()->create([
            'name' => 'Original Name',
            'phone_number' => '0788000000',
            'is_active' => true,
        ]);
        $user->assignRole('Receiver');

        $response = $this->actingAs($user)->put('/profile', [
            'name' => 'Updated Name',
            'phone_number' => '0788999888',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $user->refresh();
        $this->assertEquals('Updated Name', $user->name);
        $this->assertEquals('0788999888', $user->phone_number);

        // Audit log recorded
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'profile.updated',
            'entity_id' => $user->id,
        ]);
    }

    public function test_employee_cannot_escalate_privileges_or_deactivate_self_via_profile(): void
    {
        $user = User::factory()->create([
            'is_active' => true,
        ]);
        $user->assignRole('Receiver');

        // Attempt to pass unauthorized attributes
        $response = $this->actingAs($user)->put('/profile', [
            'name' => 'Receiver Name',
            'phone_number' => '0788111222',
            'is_active' => false,
            'roles' => ['Boss'],
            'permissions' => ['all'],
        ]);

        $response->assertRedirect();

        $user->refresh();
        $this->assertTrue($user->is_active);
        $this->assertTrue($user->hasRole('Receiver'));
        $this->assertFalse($user->hasRole('Boss'));
    }

    public function test_employee_can_update_password_with_valid_current_password(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('CurrentSecret2026!'),
            'is_active' => true,
        ]);
        $user->assignRole('Accountant');

        $response = $this->actingAs($user)->put('/profile/password', [
            'current_password' => 'CurrentSecret2026!',
            'password' => 'NewSecretPassword2026!',
            'password_confirmation' => 'NewSecretPassword2026!',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $user->refresh();
        $this->assertTrue(Hash::check('NewSecretPassword2026!', $user->password));

        // Audit log recorded
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'profile.password_changed',
            'entity_id' => $user->id,
        ]);
    }

    public function test_password_update_fails_with_incorrect_current_password(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('CurrentSecret2026!'),
            'is_active' => true,
        ]);
        $user->assignRole('Accountant');

        $response = $this->actingAs($user)->put('/profile/password', [
            'current_password' => 'WrongCurrentPassword!',
            'password' => 'NewSecretPassword2026!',
            'password_confirmation' => 'NewSecretPassword2026!',
        ]);

        $response->assertSessionHasErrors('current_password');

        $user->refresh();
        $this->assertTrue(Hash::check('CurrentSecret2026!', $user->password));
    }

    public function test_employee_can_upload_and_delete_profile_photo(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['is_active' => true]);
        $user->assignRole('Supervisor');

        $photo = UploadedFile::fake()->image('avatar.jpg', 200, 200);

        // Upload photo
        $uploadResponse = $this->actingAs($user)->post('/profile/photo', [
            'photo' => $photo,
        ]);
        $uploadResponse->assertRedirect();
        $uploadResponse->assertSessionHas('success');

        $user->refresh();
        $this->assertNotNull($user->profile_photo_path);
        Storage::disk('public')->assertExists($user->profile_photo_path);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'profile.photo_updated',
            'entity_id' => $user->id,
        ]);

        // Delete photo
        $deleteResponse = $this->actingAs($user)->delete('/profile/photo');
        $deleteResponse->assertRedirect();
        $deleteResponse->assertSessionHas('success');

        $user->refresh();
        $this->assertNull($user->profile_photo_path);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'profile.photo_removed',
            'entity_id' => $user->id,
        ]);
    }

    public function test_invalid_photo_file_is_rejected(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['is_active' => true]);
        $user->assignRole('Supervisor');

        $invalidFile = UploadedFile::fake()->create('malicious.pdf', 500);

        $response = $this->actingAs($user)->post('/profile/photo', [
            'photo' => $invalidFile,
        ]);

        $response->assertSessionHasErrors('photo');
    }
}
