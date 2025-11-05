import { useEffect, useState } from 'react';
import { supabase, Booking, Celebrity, RateCard } from '../lib/supabase';
import { formatCurrency } from '../lib/currency';

interface BookingRow extends Booking {
  id?: string;
  status?: string;
  celebrity?: Celebrity;
  rate_card?: RateCard;
}

export function BrandDashboard() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('bookings').select('*, celebrity:celebrities(*), rate_card:rate_cards(*)').order('created_at', { ascending: false });
      setBookings((data as unknown as BookingRow[]) || []);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Brand Dashboard</h1>
        <div className="bg-white rounded-xl shadow">
          <div className="grid grid-cols-5 gap-4 p-4 border-b text-sm font-semibold text-gray-700">
            <div>Celebrity</div>
            <div>Service</div>
            <div>Date</div>
            <div>Status</div>
            <div className="text-right">Amount (USD)</div>
          </div>
          {bookings.map(b => (
            <div key={`${b.id}`} className="grid grid-cols-5 gap-4 p-4 border-b text-sm">
              <div className="font-medium">{b.celebrity?.name || b.celebrity_id}</div>
              <div>{b.rate_card?.service_type || b.rate_card_id}</div>
              <div>{new Date((b as any).created_at || Date.now()).toLocaleDateString()}</div>
              <div className="capitalize">{(b as any).status || 'pending'}</div>
              <div className="text-right font-semibold">{formatCurrency(b.total_amount, 'USD')}</div>
            </div>
          ))}
          {bookings.length === 0 && (
            <div className="p-6 text-sm text-gray-600">No bookings yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
// this page has not changed at all