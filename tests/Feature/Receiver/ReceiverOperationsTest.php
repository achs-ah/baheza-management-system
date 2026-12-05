<?php

namespace Tests\Feature\Receiver;

use App\Models\Cell;
use App\Models\Collection;
use App\Models\EmployeeAssignment;
use App\Models\Household;
use App\Models\Sector;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ReceiverOperationsTest extends TestCase
{
    use RefreshDatabase;

    private User $receiver;
    private Village $assignedVillage;
    private Household $household;

    protected function setUp(): void
    {
        parent::setUp();
        foreach (['dashboard.view','payments.record','deposits.record','deposits.verify'] as $permission) Permission::firstOrCreate(['name'=>$permission,'guard_name'=>'web']);
        $role=Role::firstOrCreate(['name'=>'Receiver','guard_name'=>'web']);
        $role->syncPermissions(['dashboard.view','payments.record','deposits.record']);
        $this->receiver=User::factory()->create(); $this->receiver->assignRole($role);
        $sector=Sector::create(['name'=>'Test Sector','code'=>'TST']);
        $cell=Cell::create(['sector_id'=>$sector->id,'name'=>'Test Cell']);
        $this->assignedVillage=Village::create(['cell_id'=>$cell->id,'name'=>'Assigned Village']);
        $otherVillage=Village::create(['cell_id'=>$cell->id,'name'=>'Other Village']);
        EmployeeAssignment::create(['user_id'=>$this->receiver->id,'village_id'=>$this->assignedVillage->id,'assignment_role'=>'Receiver','is_active'=>true]);
        $this->household=Household::create(['house_code'=>'TST-001','customer_name'=>'Test Customer','sector_id'=>$sector->id,'cell_id'=>$cell->id,'village_id'=>$this->assignedVillage->id,'monthly_fee'=>3000,'status'=>'active']);
        Household::create(['house_code'=>'TST-002','customer_name'=>'Other Customer','sector_id'=>$sector->id,'cell_id'=>$cell->id,'village_id'=>$otherVillage->id,'monthly_fee'=>3000,'status'=>'active']);
    }

    public function test_receiver_records_payment_for_assigned_household_and_cannot_cross_village(): void
    {
        $this->actingAs($this->receiver)->post('/receiver/payments',['household_id'=>$this->household->id,'amount'=>1500,'payment_method'=>'momo','payer_name'=>'Actual Payer','momo_transaction_id'=>'TX-123','payment_date'=>today()->toDateString()])->assertRedirect();
        $this->assertDatabaseHas('payments',['household_id'=>$this->household->id,'payer_name'=>'Actual Payer','receiver_id'=>$this->receiver->id,'is_verified'=>0]);
        $other=Household::where('house_code','TST-002')->first();
        $batch=Collection::create(['village_id'=>$this->assignedVillage->id,'collection_date'=>today(),'status'=>'in_progress']);
        $this->actingAs($this->receiver)->post('/receiver/payments',['household_id'=>$other->id,'collection_id'=>$batch->id,'amount'=>1500,'payment_method'=>'cash','payer_name'=>'Payer','payment_date'=>today()->toDateString()])->assertNotFound();
    }

    public function test_receiver_submits_deposit_for_assigned_village_batch_with_evidence(): void
    {
        Storage::fake('local');
        $batch=Collection::create(['village_id'=>$this->assignedVillage->id,'collection_date'=>today(),'status'=>'completed']);
        $this->household->payments()->create(['receiver_id'=>$this->receiver->id,'collection_id'=>$batch->id,'amount'=>1500,'payment_method'=>'cash','payer_name'=>'Customer','payment_date'=>today(),'is_verified'=>false]);
        $this->actingAs($this->receiver)->post('/receiver/deposits',['village_id'=>$this->assignedVillage->id,'collection_id'=>$batch->id,'amount'=>1000,'deposit_date'=>today()->toDateString(),'reference_number'=>'BANK-REF','evidence'=>UploadedFile::fake()->create('slip.pdf',100,'application/pdf')])->assertRedirect();
        $this->assertDatabaseHas('deposits',['receiver_id'=>$this->receiver->id,'village_id'=>$this->assignedVillage->id,'collection_id'=>$batch->id,'status'=>'pending','reference_number'=>'BANK-REF']);
        $this->assertDatabaseHas('audit_logs',['action'=>'deposit.submitted','user_id'=>$this->receiver->id]);
    }

    public function test_receiver_cannot_verify_own_deposit_and_accountant_decision_notifies_receiver(): void
    {
        $deposit=\App\Models\Deposit::create(['receiver_id'=>$this->receiver->id,'village_id'=>$this->assignedVillage->id,'amount'=>100,'deposit_method'=>'bank','reference_number'=>'VERIFY-ME','status'=>'pending']);
        $this->actingAs($this->receiver)->post("/deposits/{$deposit->id}/decision",['status'=>'verified'])->assertForbidden();
        $accountantRole=Role::firstOrCreate(['name'=>'Accountant','guard_name'=>'web']);
        $accountantRole->syncPermissions(['deposits.verify']);
        $accountant=User::factory()->create();$accountant->assignRole($accountantRole);
        $this->actingAs($accountant)->post("/deposits/{$deposit->id}/decision",['status'=>'verified'])->assertRedirect();
        $this->assertDatabaseHas('deposits',['id'=>$deposit->id,'status'=>'verified','verified_by'=>$accountant->id]);
        $this->assertDatabaseHas('notifications',['notifiable_id'=>$this->receiver->id,'type'=>'App\\Notifications\\ReceiverDepositUpdate']);
    }
}
