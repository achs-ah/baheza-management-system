<?php

namespace App\Http\Controllers\Receiver;

use App\Http\Controllers\Controller;
use App\Models\Household;
use App\Models\Payment;
use App\Models\Village;
use App\Models\Deposit;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ReceiverDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user->hasRole('Receiver') || $user->can('receiver.dashboard'), 403);

        $villageIds = $user->assignments()->where('is_active', true)->whereNotNull('village_id')->pluck('village_id');

        $today = Carbon::today()->toDateString();
        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $monthEnd = Carbon::now()->endOfMonth()->toDateString();

        $basePayments = Payment::whereHas('household', fn ($q) => $q->whereIn('village_id', $villageIds));
        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $paid = Household::whereIn('village_id', $villageIds)
            ->withSum(['payments as paid_month' => fn ($q) => $q->whereBetween('payment_date', [$monthStart, $monthEnd])], 'amount')
            ->withSum(['payments as paid_before_month' => fn ($q) => $q->where('payment_date', '<', $monthStart)], 'amount')->get();
        $outstanding = $paid->where('status', 'active')->sum(function ($h) use ($monthStart) {
            $priorMonths = $h->created_at->copy()->startOfMonth()->diffInMonths(Carbon::parse($monthStart));
            $credit = max(0, (float) ($h->paid_before_month ?? 0) - ($priorMonths * (float) $h->monthly_fee));
            return max(0, (float) $h->monthly_fee - (float) ($h->paid_month ?? 0) - $credit);
        });

        $data = [
            'assigned_villages' => Village::whereIn('id', $villageIds)->count(),
            'assigned_households' => Household::whereIn('village_id', $villageIds)->count(),
            'today_collected' => (float) (clone $basePayments)->whereDate('payment_date', $today)->sum('amount'),
            'month_collected' => (float) (clone $basePayments)->whereBetween('payment_date', [$monthStart, $monthEnd])->sum('amount'),
            'cash_collected' => (float) (clone $basePayments)->whereBetween('payment_date', [$monthStart, $monthEnd])->where('payment_method', 'cash')->sum('amount'),
            'momo_collected' => (float) (clone $basePayments)->whereBetween('payment_date', [$monthStart, $monthEnd])->where('payment_method', 'momo')->sum('amount'),
            'bank_collected' => (float) (clone $basePayments)->whereBetween('payment_date', [$monthStart, $monthEnd])->where('payment_method', 'bank')->sum('amount'),
            'outstanding' => round($outstanding, 2),
            'pending_deposits' => (float) Deposit::where('receiver_id', $user->id)->where('status', 'pending')->sum('amount'),
            'recent_activities' => AuditLog::where('user_id', $user->id)->latest('id')->take(6)->get(['id','action','description','created_at']),
            'monthly_chart' => collect(range(5, 0))->map(function ($offset) use ($basePayments) { $date=Carbon::now()->subMonths($offset); return ['month'=>$date->format('M'),'amount'=>(float)(clone $basePayments)->whereYear('payment_date',$date->year)->whereMonth('payment_date',$date->month)->sum('amount')]; }),
        ];

        return Inertia::render('Receiver/Dashboard', ['stats' => $data]);
    }
}
