import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

const money = (n) => `${Number(n || 0).toLocaleString()} RWF`;

export default function ReceiverDashboard({ stats = {} }) {
    const cards = [
        ['Today’s collections', stats.today_collected], ['This month', stats.month_collected],
        ['Assigned villages', stats.assigned_villages], ['Assigned households', stats.assigned_households],
        ['Cash collected', stats.cash_collected], ['MoMo collected', stats.momo_collected],
        ['Outstanding payments', stats.outstanding], ['Pending deposits', stats.pending_deposits],
    ];
    const max = Math.max(1, ...(stats.monthly_chart || []).map((m) => Number(m.amount)));
    return <AppLayout title="Receiver Dashboard"><Head title="Receiver Dashboard" />
        <div className="space-y-6">
            <div><h1 className="text-2xl font-bold text-[#14532D]">Receiver Dashboard</h1><p className="text-sm text-gray-500 mt-1">Your assigned villages and collection activity.</p></div>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">{cards.map(([label, value]) => <div key={label} className="bg-white rounded-xl border border-[#E3E9E3] p-4"><div className="text-xs text-gray-500">{label}</div><div className="text-lg font-bold text-[#14532D] mt-2">{label.includes('villages') || label.includes('households') ? (value || 0) : money(value)}</div></div>)}</section>
            <section className="grid lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 bg-white rounded-xl border border-[#E3E9E3] p-5"><h2 className="font-bold mb-4">Collections by month</h2><div className="h-48 flex items-end gap-3">{(stats.monthly_chart || []).map((m) => <div key={m.month} className="flex-1 h-full flex flex-col justify-end items-center gap-2"><span className="text-[10px] text-gray-500">{money(m.amount)}</span><div className="w-full max-w-16 rounded-t bg-[#16A34A]" style={{ height: `${Math.max(4, (Number(m.amount) / max) * 72)}%` }} /><span className="text-xs text-gray-500">{m.month}</span></div>)}</div></div>
                <div className="bg-white rounded-xl border border-[#E3E9E3] p-5"><h2 className="font-bold mb-3">Recent activity</h2><div className="space-y-3">{(stats.recent_activities || []).length ? stats.recent_activities.map((a) => <div key={a.id} className="border-l-2 border-green-600 pl-3"><div className="text-sm font-medium">{a.description}</div><div className="text-xs text-gray-500">{a.created_at}</div></div>) : <p className="text-sm text-gray-500">No recent activity.</p>}</div></div>
            </section>
            <Link href="/receiver/record-payment" className="inline-flex bg-[#14532D] text-white rounded-lg px-4 py-3 text-sm font-semibold">Record a payment</Link>
        </div>
    </AppLayout>;
}
