<?php

namespace App\Http\Controllers\Receiver;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Collection;
use App\Models\CustomerReport;
use App\Models\Deposit;
use App\Models\ExtraCharge;
use App\Models\Household;
use App\Models\Payment;
use App\Models\Village;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ReceiverModuleController extends Controller
{
    private const PAGES = [
        'villages' => ['My Villages', 'Assigned villages, household counts and village collections.'],
        'households' => ['Households', 'Search assigned households, review payment history or submit a customer report.'],
        'record-payment' => ['Record Payment', 'Record a cash, MoMo or bank payment for an assigned household.'],
        'payment-history' => ['Payment History', 'Payment records and customer balances for your villages.'],
        'daily-collections' => ['Daily Collections', 'Daily payment totals grouped by method and village.'],
        'deposits' => ['Bank Deposits', 'Submit village collection batches for independent verification.'],
        'unpaid-customers' => ['Unpaid Customers', 'Customers with an outstanding balance this month.'],
        'extra-charges' => ['Extra Waste Charges', 'Approved extra bag charges and their payment status.'],
        'customer-reports' => ['Customer Reports', 'Track move-out, vacant house, complaint and correction reports.'],
        'reports' => ['Reports', 'Collection, payment and reconciliation summaries.'],
        'notifications' => ['Notifications', 'Updates and instructions sent to your account.'],
        'profile' => ['My Profile', 'Personal, employee, role and assigned village information.'],
    ];

    private function villages(Request $request) { return $request->user()->assignments()->where('is_active', true)->whereNotNull('village_id')->pluck('village_id'); }

    private function guard(Request $request): void
    {
        abort_unless($request->user()->hasRole('Receiver') && $request->user()->can('dashboard.view'), 403);
    }

    public function show(Request $request, string $page)
    {
        $this->guard($request);
        abort_unless(isset(self::PAGES[$page]), 404);
        $villageIds = $this->villages($request);
        $user = $request->user();
        $search = trim((string) $request->query('search', ''));
        $from = $request->query('from', now()->startOfMonth()->toDateString());
        $to = $request->query('to', now()->toDateString());
        $villages = Village::with('cell.sector')->whereIn('id', $villageIds)->orderBy('name')->get();
        $households = Household::with(['village.cell.sector', 'payments' => fn ($q) => $q->latest('payment_date')->limit(5)])
            ->whereIn('village_id', $villageIds)
            ->when($search, fn ($q) => $q->where(fn ($s) => $s->where('customer_name', 'like', "%$search%")->orWhere('house_code', 'like', "%$search%")->orWhere('phone_number', 'like', "%$search%")))
            ->when($request->query('village_id'), fn ($q, $id) => $q->where('village_id', $id))
            ->orderBy('house_code')->paginate(25)->withQueryString();
        $householdOptions = Household::with('village')->whereIn('village_id', $villageIds)->orderBy('house_code')->get(['id','house_code','customer_name','village_id']);
        $payments = Payment::with(['household.village', 'receiver'])->whereHas('household', fn ($q) => $q->whereIn('village_id', $villageIds))
            ->when($search, fn ($q) => $q->whereHas('household', fn ($h) => $h->where('house_code', 'like', "%$search%")->orWhere('customer_name', 'like', "%$search%")))
            ->when($request->query('method'), fn ($q, $m) => $q->where('payment_method', $m))
            ->whereBetween('payment_date', [$from, $to])->latest('payment_date')->paginate(25)->withQueryString();
        $monthPayments = Payment::whereHas('household', fn ($q) => $q->whereIn('village_id', $villageIds))->whereBetween('payment_date', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()]);
        $monthStart=now()->startOfMonth()->toDateString();
        $unpaid = Household::with(['village', 'payments' => fn ($q) => $q->whereBetween('payment_date', [$monthStart, now()->endOfMonth()->toDateString()])])
            ->withSum(['payments as paid_before_month'=>fn($q)=>$q->where('payment_date','<',$monthStart)],'amount')
            ->whereIn('village_id', $villageIds)->where('status', 'active')->get()->map(function ($h) use ($monthStart) {
            $paid = (float) $h->payments->sum('amount');
            $priorMonths=$h->created_at->copy()->startOfMonth()->diffInMonths(\Illuminate\Support\Carbon::parse($monthStart));
            $credit=max(0,(float)($h->paid_before_month??0)-($priorMonths*(float)$h->monthly_fee));
            return ['id'=>$h->id,'house_code'=>$h->house_code,'customer_name'=>$h->customer_name,'phone_number'=>$h->phone_number,'village_name'=>$h->village?->name,'monthly_fee'=>(float)$h->monthly_fee,'paid'=>$paid,'balance'=>max(0,(float)$h->monthly_fee-$paid-$credit),'last_payment'=>$h->payments->sortByDesc('payment_date')->first()?->payment_date?->toDateString()];
        })->filter(fn ($h) => $h['balance'] > 0)->values();
        $deposits = Deposit::with(['village', 'receiver', 'collection'])->where('receiver_id', $user->id)->whereIn('village_id', $villageIds)->latest()->paginate(25)->withQueryString();
        $charges = ExtraCharge::with('household.village')->where('status','approved')->whereHas('household',fn($q)=>$q->whereIn('village_id',$villageIds))->latest()->get();
        $reports = CustomerReport::with('household.village')->where('reported_by',$user->id)->whereHas('household',fn($q)=>$q->whereIn('village_id',$villageIds))->latest()->paginate(25)->withQueryString();
        $collections = Collection::whereIn('village_id',$villageIds)->whereBetween('collection_date',[$from,$to])->with('village')->withSum(['payments as collected_amount'], 'amount')->get();
        $data = match ($page) {
            'villages' => ['villages'=>$villages->map(fn($v)=>['id'=>$v->id,'name'=>$v->name,'cell'=>$v->cell?->name,'sector'=>$v->cell?->sector?->name,'households_count'=>$v->households()->count(),'collected'=>(float)Payment::whereHas('household',fn($q)=>$q->where('village_id',$v->id))->whereBetween('payment_date',[now()->startOfMonth()->toDateString(),now()->endOfMonth()->toDateString()])->sum('amount')])],
            'households' => ['households'=>$households,'villages'=>$villages],
            'record-payment' => ['households'=>$householdOptions,'villages'=>$villages,'batches'=>Collection::whereIn('village_id',$villageIds)->where('status','!=','completed')->latest('collection_date')->get()],
            'payment-history' => ['payments'=>$payments,'outstanding'=>$unpaid],
            'daily-collections' => ['payments'=>$payments,'summary'=>['cash'=>(float)(clone $monthPayments)->where('payment_method','cash')->sum('amount'),'momo'=>(float)(clone $monthPayments)->where('payment_method','momo')->sum('amount'),'bank'=>(float)(clone $monthPayments)->where('payment_method','bank')->sum('amount'),'transactions'=>(clone $monthPayments)->count()],'village_summaries'=>$villages->map(fn($v)=>['name'=>$v->name,'amount'=>(float)Payment::whereHas('household',fn($q)=>$q->where('village_id',$v->id))->whereDate('payment_date',now()->toDateString())->sum('amount')])],
            'deposits' => ['deposits'=>$deposits,'villages'=>$villages,'batches'=>Collection::whereIn('village_id',$villageIds)->latest('collection_date')->get()],
            'unpaid-customers' => ['households'=>$unpaid],
            'extra-charges' => ['charges'=>$charges],
            'customer-reports' => ['reports'=>$reports,'households'=>$households->items()],
            'reports' => ['payments'=>$payments,'deposits'=>$deposits,'reconciliation'=>['cash'=>(float)(clone $monthPayments)->where('payment_method','cash')->sum('amount'),'momo'=>(float)(clone $monthPayments)->where('payment_method','momo')->sum('amount'),'verified_deposits'=>(float)Deposit::where('receiver_id',$user->id)->where('status','verified')->whereBetween('deposit_date',[$from,$to])->sum('amount'),'pending_deposits'=>(float)Deposit::where('receiver_id',$user->id)->where('status','pending')->whereBetween('deposit_date',[$from,$to])->sum('amount')],'summary'=>['cash'=>(float)(clone $monthPayments)->where('payment_method','cash')->sum('amount'),'momo'=>(float)(clone $monthPayments)->where('payment_method','momo')->sum('amount'),'bank'=>(float)(clone $monthPayments)->where('payment_method','bank')->sum('amount'),'outstanding'=>(float)$unpaid->sum('balance')]],
            'notifications' => ['notifications'=>$user->notifications()->latest()->paginate(25)],
            'profile' => ['profile'=>['name'=>$user->name,'email'=>$user->email,'phone_number'=>$user->phone_number,'roles'=>$user->getRoleNames(),'villages'=>$villages->pluck('name')]],
        };
        return Inertia::render('Receiver/Module', ['page'=>$page,'title'=>self::PAGES[$page][0],'description'=>self::PAGES[$page][1],'data'=>$data,'filters'=>['search'=>$search,'from'=>$from,'to'=>$to,'method'=>$request->query('method','')]]);
    }

    public function payment(Request $request)
    {
        $this->guard($request); abort_unless($request->user()->can('payments.record'),403);
        $v=$request->validate(['household_id'=>'required|integer|exists:households,id','collection_id'=>'required_if:payment_method,cash|nullable|integer','amount'=>'required|numeric|min:1','payment_method'=>'required|in:cash,momo,bank','payer_name'=>'required|string|max:255','payer_phone'=>'nullable|string|max:40','momo_transaction_id'=>'nullable|string|max:255','payment_date'=>'required|date|before_or_equal:today','notes'=>'nullable|string|max:2000']);
        $household=Household::whereIn('village_id',$this->villages($request))->findOrFail($v['household_id']);
        if (!empty($v['collection_id'])) Collection::where('village_id',$household->village_id)->findOrFail($v['collection_id']);
        $payment=DB::transaction(fn()=>Payment::create([...$v,'receiver_id'=>$request->user()->id,'is_verified'=>false]));
        $this->audit($request,'payment.recorded',$payment,"Payment {$payment->amount} recorded for {$household->house_code}");
        return back()->with('success','Payment recorded.');
    }

    public function deposit(Request $request)
    {
        $this->guard($request); abort_unless($request->user()->can('deposits.record'),403);
        $v=$request->validate(['village_id'=>'required|integer','collection_id'=>'required|integer','amount'=>'required|numeric|min:1','deposit_date'=>'required|date|before_or_equal:today','reference_number'=>'required|string|max:255','evidence'=>'required|file|mimes:jpg,jpeg,png,pdf|max:10240','notes'=>'nullable|string|max:2000']);
        abort_unless($this->villages($request)->contains((int)$v['village_id']),403);
        $path=$request->file('evidence')->store('deposit-evidence','local');
        try {
            $deposit=DB::transaction(function () use ($v, $request, $path) {
                $batch=Collection::where('village_id',$v['village_id'])->lockForUpdate()->findOrFail($v['collection_id']);
                $collected=(float)Payment::where('collection_id',$batch->id)->where('payment_method','cash')->sum('amount');
                $alreadyDeposited=(float)Deposit::where('collection_id',$batch->id)->whereIn('status',['pending','verified'])->sum('amount');
                abort_if((float)$v['amount'] > max(0,$collected-$alreadyDeposited),422,'Deposit exceeds the remaining cash collected for this batch.');
                return Deposit::create(['receiver_id'=>$request->user()->id,'village_id'=>$v['village_id'],'collection_id'=>$batch->id,'amount'=>$v['amount'],'deposit_date'=>$v['deposit_date'],'deposit_method'=>'bank','reference_number'=>$v['reference_number'],'evidence_path'=>$path,'notes'=>$v['notes']??null,'status'=>'pending']);
            });
        } catch (\Throwable $e) {
            Storage::disk('local')->delete($path);
            throw $e;
        }
        $this->audit($request,'deposit.submitted',$deposit,'Deposit submitted for verification');
        return back()->with('success','Deposit submitted for verification.');
    }

    public function customerReport(Request $request)
    {
        $this->guard($request);
        $v=$request->validate(['household_id'=>'required|integer','type'=>'required|in:move_out,vacant,complaint,correction','description'=>'required|string|max:3000','details'=>'nullable|array']);
        $h=Household::whereIn('village_id',$this->villages($request))->findOrFail($v['household_id']);
        $report=DB::transaction(function()use($v,$h,$request){$report=CustomerReport::create([...$v,'reported_by'=>$request->user()->id]);if(in_array($v['type'],['move_out','vacant'],true)){ $old=$h->only(['status','move_out_date']);$h->update(['status'=>$v['type']==='vacant'?'vacant':'moved_out','move_out_date'=>$v['type']==='move_out'?today():null]);$h->histories()->create(['user_id'=>$request->user()->id,'action_type'=>$v['type'],'description'=>$v['description'],'previous_data'=>$old,'new_data'=>$h->only(['status','move_out_date'])]);}return $report;});
        $this->audit($request,'customer_report.submitted',$report,'Customer report submitted');return back()->with('success','Report submitted to Supervisor.');
    }

    public function extraChargePayment(Request $request, ExtraCharge $charge)
    {
        $this->guard($request); abort_unless($request->user()->can('payments.record'),403); abort_unless($charge->status==='approved' && $charge->payment_id===null,409);
        abort_unless($charge->amount==(float)($charge->extra_bags*3000),409);
        $v=$request->validate(['payment_method'=>'required|in:cash,momo,bank','payer_name'=>'required|string|max:255','momo_transaction_id'=>'nullable|string|max:255']);
        abort_unless($this->villages($request)->contains($charge->household->village_id),403);
        DB::transaction(function()use($charge,$request,$v){$p=Payment::create(['household_id'=>$charge->household_id,'receiver_id'=>$request->user()->id,'amount'=>$charge->amount,'payment_method'=>$v['payment_method'],'payer_name'=>$v['payer_name'],'momo_transaction_id'=>$v['momo_transaction_id']??null,'payment_date'=>today(),'notes'=>'Approved extra waste charge #'.$charge->id]);$charge->update(['payment_id'=>$p->id]);});
        $this->audit($request,'extra_charge.paid',$charge,'Approved extra charge payment recorded');return back()->with('success','Extra charge payment recorded.');
    }

    public function decideDeposit(Request $request, Deposit $deposit)
    {
        abort_unless($request->user()->can('deposits.verify') && !$request->user()->hasRole('Receiver'),403);
        $v=$request->validate(['status'=>'required|in:verified,rejected','notes'=>'nullable|string|max:2000']);
        DB::transaction(function()use($request,$deposit,$v){
            $locked=Deposit::whereKey($deposit->id)->lockForUpdate()->firstOrFail();
            abort_unless($locked->status==='pending' && $locked->receiver_id!==$request->user()->id,409);
            $locked->update(['status'=>$v['status'],'verified_by'=>$request->user()->id,'verified_at'=>now(),'notes'=>$v['notes']??$locked->notes]);
            $locked->receiver->notifications()->create(['id'=>(string)\Illuminate\Support\Str::uuid(),'type'=>'App\\Notifications\\ReceiverDepositUpdate','data'=>['type'=>'deposit','title'=>$v['status']==='verified'?'Deposit verified':'Deposit rejected','message'=>"Deposit #{$locked->id} was {$v['status']}.".(!empty($v['notes'])?' '.$v['notes']:''),'link'=>'/receiver/deposits'],'read_at'=>null]);
            AuditLog::create(['user_id'=>$request->user()->id,'action'=>'deposit.'.$v['status'],'entity_type'=>Deposit::class,'entity_id'=>$locked->id,'description'=>'Deposit '.$v['status'].' by independent verifier','ip_address'=>$request->ip()]);
        });
        return back()->with('success','Deposit decision saved.');
    }

    public function depositEvidence(Request $request, Deposit $deposit)
    {
        abort_unless($request->user()->id===$deposit->receiver_id || $request->user()->can('deposits.verify'),403);
        abort_unless($deposit->evidence_path && Storage::disk('local')->exists($deposit->evidence_path),404);
        return Storage::disk('local')->download($deposit->evidence_path, basename($deposit->evidence_path));
    }

    private function audit(Request $request,string $action,$model,string $description):void { AuditLog::create(['user_id'=>$request->user()->id,'action'=>$action,'entity_type'=>get_class($model),'entity_id'=>$model->id,'description'=>$description,'ip_address'=>$request->ip()]); }
}
