<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\Cell;
use App\Models\Collection;
use App\Models\Deposit;
use App\Models\EmployeeAssignment;
use App\Models\ExtraCharge;
use App\Models\Household;
use App\Models\Payment;
use App\Models\Payroll;
use App\Models\ReceiverDebt;
use App\Models\Reconciliation;
use App\Models\RecruitmentApplication;
use App\Models\Sector;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BahezaOperationalDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Sectors, Cells, Villages
        $kicukiro = Sector::firstOrCreate(
            ['code' => 'SEC-KCK'],
            ['name' => 'Kicukiro', 'is_active' => true]
        );

        $gahanga = Sector::firstOrCreate(
            ['code' => 'SEC-GHG'],
            ['name' => 'Gahanga', 'is_active' => true]
        );

        // Cells
        $gatenga = Cell::firstOrCreate(
            ['sector_id' => $kicukiro->id, 'name' => 'Gatenga'],
            ['is_active' => true]
        );

        $nyarurama = Cell::firstOrCreate(
            ['sector_id' => $kicukiro->id, 'name' => 'Nyarurama'],
            ['is_active' => true]
        );

        $kagasa = Cell::firstOrCreate(
            ['sector_id' => $gahanga->id, 'name' => 'Kagasa'],
            ['is_active' => true]
        );

        // Villages
        $ihuriro = Village::firstOrCreate(
            ['cell_id' => $gatenga->id, 'name' => 'Ihuriro'],
            ['is_active' => true]
        );

        $karambo = Village::firstOrCreate(
            ['cell_id' => $gatenga->id, 'name' => 'Karambo'],
            ['is_active' => true]
        );

        $ramiro = Village::firstOrCreate(
            ['cell_id' => $nyarurama->id, 'name' => 'Ramiro'],
            ['is_active' => true]
        );

        $rukore = Village::firstOrCreate(
            ['cell_id' => $kagasa->id, 'name' => 'Rukore'],
            ['is_active' => true]
        );

        // 2. Provision Official Employees for the 6 Roles
        $commonPassword = Hash::make('BahezaPass2026!');

        $boss = User::firstOrCreate(
            ['email' => 'boss@baheza.rw'],
            ['name' => 'Eugene Rutembesa', 'password' => $commonPassword, 'is_active' => true]
        );
        $boss->syncRoles(['Boss']);

        $gm = User::firstOrCreate(
            ['email' => 'gm@baheza.rw'],
            ['name' => 'Claire Mukamana', 'password' => $commonPassword, 'is_active' => true]
        );
        $gm->syncRoles(['General Manager']);

        $supervisor = User::firstOrCreate(
            ['email' => 'supervisor@baheza.rw'],
            ['name' => 'Jean Damascene', 'password' => $commonPassword, 'is_active' => true]
        );
        $supervisor->syncRoles(['Supervisor']);

        $receiver = User::firstOrCreate(
            ['email' => 'receiver@baheza.rw'],
            ['name' => 'Eric Ndayisaba', 'password' => $commonPassword, 'is_active' => true]
        );
        $receiver->syncRoles(['Receiver']);

        $accountant = User::firstOrCreate(
            ['email' => 'accountant@baheza.rw'],
            ['name' => 'Francine Uwera', 'password' => $commonPassword, 'is_active' => true]
        );
        $accountant->syncRoles(['Accountant']);

        $editor = User::firstOrCreate(
            ['email' => 'editor@baheza.rw'],
            ['name' => 'Patrick Habimana', 'password' => $commonPassword, 'is_active' => true]
        );
        $editor->syncRoles(['Data Editor']);

        // 3. Employee Assignments
        EmployeeAssignment::firstOrCreate(
            ['user_id' => $supervisor->id, 'cell_id' => $gatenga->id],
            ['sector_id' => $kicukiro->id, 'assignment_role' => 'Supervisor', 'is_active' => true]
        );

        EmployeeAssignment::firstOrCreate(
            ['user_id' => $receiver->id, 'village_id' => $ihuriro->id],
            ['sector_id' => $kicukiro->id, 'cell_id' => $gatenga->id, 'assignment_role' => 'Receiver', 'is_active' => true]
        );

        // 4. Households
        $h1 = Household::firstOrCreate(
            ['house_code' => 'BHZ-GTG-001'],
            [
                'customer_name' => 'Manzi Theogene',
                'phone_number' => '0788112233',
                'sector_id' => $kicukiro->id,
                'cell_id' => $gatenga->id,
                'village_id' => $ihuriro->id,
                'monthly_fee' => 3000.00,
                'status' => 'active',
                'registered_by' => $supervisor->id,
            ]
        );

        $h2 = Household::firstOrCreate(
            ['house_code' => 'BHZ-GTG-002'],
            [
                'customer_name' => 'Uwimana Chantal',
                'phone_number' => '0788445566',
                'sector_id' => $kicukiro->id,
                'cell_id' => $gatenga->id,
                'village_id' => $ihuriro->id,
                'monthly_fee' => 3000.00,
                'status' => 'active',
                'registered_by' => $supervisor->id,
            ]
        );

        $h3 = Household::firstOrCreate(
            ['house_code' => 'BHZ-GTG-003'],
            [
                'customer_name' => 'Kayitesi Alice',
                'phone_number' => '0788778899',
                'sector_id' => $kicukiro->id,
                'cell_id' => $gatenga->id,
                'village_id' => $karambo->id,
                'monthly_fee' => 4500.00,
                'status' => 'active',
                'registered_by' => $supervisor->id,
            ]
        );

        $h4 = Household::firstOrCreate(
            ['house_code' => 'BHZ-NYR-001'],
            [
                'customer_name' => 'Bizimana Claude',
                'phone_number' => '0789001122',
                'sector_id' => $kicukiro->id,
                'cell_id' => $nyarurama->id,
                'village_id' => $ramiro->id,
                'monthly_fee' => 3000.00,
                'status' => 'vacant',
                'registered_by' => $editor->id,
            ]
        );

        // 5. Payments
        Payment::firstOrCreate(
            ['household_id' => $h1->id, 'payment_date' => now()->toDateString()],
            [
                'receiver_id' => $receiver->id,
                'amount' => 3000.00,
                'payment_method' => 'cash',
                'payer_name' => 'Manzi Theogene',
                'payer_phone' => '0788112233',
                'is_verified' => true,
                'verified_by' => $accountant->id,
                'verified_at' => now(),
            ]
        );

        Payment::firstOrCreate(
            ['household_id' => $h2->id, 'payment_date' => now()->toDateString()],
            [
                'receiver_id' => $receiver->id,
                'amount' => 3000.00,
                'payment_method' => 'momo',
                'momo_transaction_id' => 'MTN-MM-948102',
                'payer_name' => 'Uwimana Chantal',
                'payer_phone' => '0788445566',
                'is_verified' => true,
                'verified_by' => $accountant->id,
                'verified_at' => now(),
            ]
        );

        // 6. Deposits
        Deposit::firstOrCreate(
            ['receiver_id' => $receiver->id, 'reference_number' => 'BK-SLIP-77821'],
            [
                'amount' => 6000.00,
                'deposit_method' => 'bank',
                'status' => 'verified',
                'verified_by' => $accountant->id,
                'verified_at' => now(),
                'notes' => 'Verified against Bank of Kigali cash deposit receipt',
            ]
        );

        // Pending deposit waiting for Accountant review
        Deposit::firstOrCreate(
            ['receiver_id' => $receiver->id, 'reference_number' => 'BK-SLIP-89104'],
            [
                'amount' => 3000.00,
                'deposit_method' => 'bank',
                'status' => 'pending',
                'notes' => 'Awaiting bank statement confirmation',
            ]
        );

        // 7. Receiver Debt & Reconciliation
        ReceiverDebt::firstOrCreate(
            ['receiver_id' => $receiver->id, 'amount' => 1500.00],
            [
                'reason' => 'Discrepancy in Ihuriro collection on 2026-11-15',
                'status' => 'pending',
            ]
        );

        Reconciliation::firstOrCreate(
            ['accountant_id' => $accountant->id, 'receiver_id' => $receiver->id, 'reconciliation_date' => now()->subDay()->toDateString()],
            [
                'collected_cash' => 7500.00,
                'collected_momo' => 3000.00,
                'deposited_amount' => 9000.00,
                'discrepancy_amount' => 1500.00,
                'status' => 'discrepancy',
                'notes' => 'Shortfall recorded as debt against receiver',
            ]
        );

        // 8. Collections Progress
        Collection::firstOrCreate(
            ['village_id' => $ihuriro->id, 'collection_date' => now()->toDateString()],
            [
                'supervisor_id' => $supervisor->id,
                'total_households' => 45,
                'collected_households' => 42,
                'status' => 'completed',
                'notes' => '3 households locked; follow-up scheduled for Friday',
            ]
        );

        // 9. Extra Charge
        ExtraCharge::firstOrCreate(
            ['household_id' => $h3->id, 'amount' => 2000.00],
            [
                'requested_by' => $receiver->id,
                'approved_by' => $supervisor->id,
                'reason' => 'Excess construction and renovation debris',
                'status' => 'approved',
                'approved_at' => now(),
            ]
        );

        // 10. Fleet Vehicles
        Vehicle::firstOrCreate(
            ['plate_number' => 'RAD 421 B'],
            [
                'vehicle_type' => 'Compactor Truck (10T)',
                'model' => 'Isuzu FVR 2022',
                'driver_name' => 'Kanimba Eric',
                'status' => 'operational',
            ]
        );

        Vehicle::firstOrCreate(
            ['plate_number' => 'RAE 108 D'],
            [
                'vehicle_type' => 'Medium Tipper (5T)',
                'model' => 'Mitsubishi Fuso 2020',
                'driver_name' => 'Murenzi Vianney',
                'status' => 'maintenance',
                'issue_description' => 'Hydraulic lift cylinder seal leakage',
                'maintenance_cost' => 180000.00,
            ]
        );

        // 11. Recruitment Applications
        RecruitmentApplication::firstOrCreate(
            ['email' => 'jean.mugabo@gmail.com'],
            [
                'applicant_name' => 'Jean de Dieu Mugabo',
                'phone' => '0783344556',
                'role_applied' => 'Receiver',
                'status' => 'pending',
                'notes' => 'Resident of Gatenga with previous cash handling experience',
            ]
        );

        // 12. Payroll
        Payroll::firstOrCreate(
            ['month_year' => '2026-10'],
            [
                'total_amount' => 4850000.00,
                'employee_count' => 24,
                'prepared_by' => $accountant->id,
                'signed_by' => $boss->id,
                'signed_at' => now()->subWeeks(2),
                'status' => 'signed',
                'notes' => 'October operational payroll signed by Boss',
            ]
        );

        // 13. Audit Log
        AuditLog::record(
            'system.seeded',
            'Initialized Baheza operational data with official 6-role hierarchy',
            'System',
            null,
            $boss->id
        );
    }
}
