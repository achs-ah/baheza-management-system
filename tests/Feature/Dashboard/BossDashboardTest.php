<?php

namespace Tests\Feature\Dashboard;

use App\Models\AuditLog;
use App\Models\Cell;
use App\Models\Collection;
use App\Models\Household;
use App\Models\Payment;
use App\Models\Sector;
use App\Models\User;
use App\Models\Village;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class BossDashboardTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_root_page_renders_login_for_guests_and_redirects_authenticated_users(): void
    {
        $guestResponse = $this->get('/');
        $guestResponse->assertStatus(200);
        $guestResponse->assertInertia(fn ($page) => $page
            ->component('Auth/Login')
            ->where('locale', 'rw')
        );

        $user = User::factory()->create(['is_active' => true]);
        $user->assignRole('Boss');

        $authResponse = $this->actingAs($user)->get('/');
        $authResponse->assertRedirect('/dashboard');
    }

    public function test_boss_dashboard_returns_all_required_analytics_and_cards(): void
    {
        $boss = User::factory()->create(['is_active' => true, 'locale' => 'rw']);
        $boss->assignRole('Boss');

        $receiverA = User::factory()->create(['name' => 'Receiver Alpha', 'is_active' => true]);
        $receiverA->assignRole('Receiver');

        $receiverB = User::factory()->create(['name' => 'Receiver Beta', 'is_active' => true]);
        $receiverB->assignRole('Receiver');

        $sector = Sector::create(['name' => 'Kimihurura', 'code' => 'SEC-KMH-T', 'is_active' => true]);
        $cell = Cell::create(['sector_id' => $sector->id, 'name' => 'Kamukina', 'is_active' => true]);
        $village = Village::create(['cell_id' => $cell->id, 'name' => 'Inyange', 'is_active' => true]);

        $h1 = Household::create([
            'house_code' => 'TST-001',
            'customer_name' => 'Client One',
            'phone_number' => '0788000001',
            'sector_id' => $sector->id,
            'cell_id' => $cell->id,
            'village_id' => $village->id,
            'monthly_fee' => 3000,
            'status' => 'active',
        ]);

        $h2 = Household::create([
            'house_code' => 'TST-002',
            'customer_name' => 'Client Two',
            'phone_number' => '0788000002',
            'sector_id' => $sector->id,
            'cell_id' => $cell->id,
            'village_id' => $village->id,
            'monthly_fee' => 5000,
            'status' => 'active',
        ]);

        Payment::create([
            'household_id' => $h1->id,
            'receiver_id' => $receiverA->id,
            'amount' => 3000,
            'payment_method' => 'momo',
            'payment_date' => now()->toDateString(),
            'is_verified' => true,
        ]);

        Payment::create([
            'household_id' => $h2->id,
            'receiver_id' => $receiverB->id,
            'amount' => 2000,
            'payment_method' => 'cash',
            'payment_date' => now()->toDateString(),
            'is_verified' => true,
        ]);

        Collection::create([
            'village_id' => $village->id,
            'collection_date' => now()->toDateString(),
            'total_households' => 10,
            'collected_households' => 8,
            'status' => 'completed',
        ]);

        AuditLog::record('payment.recorded', 'Test payment recorded', 'Payment', null, $boss->id);

        $response = $this->actingAs($boss)->get('/dashboard');

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->where('isBoss', true)
            ->where('boss_dashboard.stats.active_sectors', 1)
            ->where('boss_dashboard.stats.total_households', 2)
            ->where('boss_dashboard.stats.payments_all_time', 5000)
            ->where('boss_dashboard.payment_methods.total_amount', 5000)
            ->has('boss_dashboard.collection_trend', 12)
            ->where('boss_dashboard.sector_performance.0.sector_name', 'Kimihurura')
            ->where('boss_dashboard.sector_performance.0.collected', 5000)
            ->where('boss_dashboard.sector_performance.0.target', 8000)
            ->where('boss_dashboard.sector_performance.0.achievement', 62.5)
            ->where('boss_dashboard.sector_performance.0.status', 'in_progress')
            ->where('boss_dashboard.outstanding_payments.amount', 3000)
            ->where('boss_dashboard.outstanding_payments.customers_left', 1)
            ->where('boss_dashboard.collection_status.completed', 1)
            ->where('boss_dashboard.top_receivers.0.name', 'Receiver Alpha')
            ->has('boss_dashboard.recent_activities')
        );
    }

    public function test_boss_navigation_pages_and_permissions(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        foreach (['/sectors', '/collections', '/payments', '/reports', '/settings'] as $route) {
            $this->actingAs($boss)->get($route)->assertStatus(200);
        }

        $receiver = User::factory()->create(['is_active' => true]);
        $receiver->assignRole('Receiver');

        $this->actingAs($receiver)->get('/settings')->assertStatus(403);
        $this->actingAs($receiver)->get('/boss/dashboard/data')->assertStatus(403);
        $this->actingAs($receiver)->get('/payments')->assertStatus(200);

        $bossJson = $this->actingAs($boss)->getJson('/boss/dashboard/data?trend_months=6&period=all');
        $bossJson->assertStatus(200)
            ->assertJsonCount(6, 'boss_dashboard.collection_trend');

        $settingsPost = $this->actingAs($boss)->post('/settings', ['locale' => 'rw']);
        $settingsPost->assertRedirect();
    }
}
