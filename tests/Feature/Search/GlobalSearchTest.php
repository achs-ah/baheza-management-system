<?php

namespace Tests\Feature\Search;

use App\Models\Cell;
use App\Models\Collection;
use App\Models\Deposit;
use App\Models\Household;
use App\Models\Payment;
use App\Models\Sector;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\Village;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class GlobalSearchTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_unauthenticated_user_cannot_access_search(): void
    {
        $response = $this->getJson('/search?q=test');
        $response->assertStatus(401);
    }

    public function test_empty_or_short_query_returns_empty_results(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        $responseEmpty = $this->actingAs($boss)->getJson('/search?q=');
        $responseEmpty->assertStatus(200);
        $responseEmpty->assertJson([
            'results' => [],
            'total_count' => 0,
        ]);

        $responseShort = $this->actingAs($boss)->getJson('/search?q=a');
        $responseShort->assertStatus(200);
        $responseShort->assertJson([
            'results' => [],
            'total_count' => 0,
        ]);
    }

    public function test_boss_can_search_and_receive_multi_category_results(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        // Create fixtures
        $employee = User::factory()->create([
            'name' => 'Kagabo Emmanuel',
            'email' => 'kagabo.test@baheza.rw',
            'is_active' => true,
        ]);
        $employee->assignRole('Supervisor');

        $sector = Sector::firstOrCreate(['code' => 'KCK-SRCH'], ['name' => 'Kicukiro Search', 'is_active' => true]);
        $cell = Cell::firstOrCreate(['name' => 'Search Cell', 'sector_id' => $sector->id], ['is_active' => true]);
        $village = Village::firstOrCreate(['name' => 'Search Village', 'cell_id' => $cell->id], ['is_active' => true]);

        $household = Household::create([
            'house_code' => 'KCK-9901',
            'customer_name' => 'Kagabo Residence',
            'phone_number' => '0788990011',
            'sector_id' => $sector->id,
            'cell_id' => $cell->id,
            'village_id' => $village->id,
            'monthly_fee' => 4000,
            'status' => 'active',
        ]);

        $vehicle = Vehicle::create([
            'plate_number' => 'RAC 990 K',
            'model' => 'Isuzu Elf Garbage Truck',
            'driver_name' => 'Kagabo Driver',
            'status' => 'active',
        ]);

        $response = $this->actingAs($boss)->getJson('/search?q=Kagabo');
        $response->assertStatus(200);

        $data = $response->json();
        $this->assertArrayHasKey('results', $data);

        // Should find in Employees, Households, and Vehicles
        $this->assertArrayHasKey('Employees', $data['results']);
        $this->assertArrayHasKey('Households', $data['results']);
        $this->assertArrayHasKey('Vehicles', $data['results']);
    }

    public function test_unauthorized_records_are_hidden_based_on_user_permissions(): void
    {
        // Receiver role has limited permissions (e.g. payments, households view, but NOT employees.view or vehicles.view)
        $receiver = User::factory()->create(['is_active' => true]);
        $receiver->assignRole('Receiver');

        // Target employee
        User::factory()->create([
            'name' => 'Target Person Search',
            'email' => 'target.person@baheza.rw',
            'is_active' => true,
        ]);

        // Target vehicle
        Vehicle::create([
            'plate_number' => 'RAE 555 P',
            'model' => 'Mitsubishi Canter',
            'driver_name' => 'Target Person Driver',
            'status' => 'active',
        ]);

        $response = $this->actingAs($receiver)->getJson('/search?q=Target Person');
        $response->assertStatus(200);

        $data = $response->json();

        // Receiver should NOT see Employees or Vehicles
        $this->assertArrayNotHasKey('Employees', $data['results'] ?? []);
        $this->assertArrayNotHasKey('Vehicles', $data['results'] ?? []);
    }

    public function test_search_sanitization_prevents_sql_injection_or_crashes(): void
    {
        $boss = User::factory()->create(['is_active' => true]);
        $boss->assignRole('Boss');

        // Malicious or special queries
        $queries = [
            "' OR 1=1 --",
            "<script>alert('xss')</script>",
            "%%%$$$###@@@",
            "SELECT * FROM users",
        ];

        foreach ($queries as $q) {
            $response = $this->actingAs($boss)->getJson('/search?q=' . urlencode($q));
            $response->assertStatus(200);
            $this->assertIsArray($response->json('results'));
        }
    }
}
