import { useEffect, useMemo, useState } from 'react';
import { supabase, Celebrity, RateCard } from '../lib/supabase';
import { formatCurrency, SUPPORTED_CURRENCIES, SupportedCurrency } from '../lib/currency';

type EditingState = (RateCard & { isNew?: boolean }) | null;

export function TalentDashboard() {
  const [profile, setProfile] = useState<Celebrity | null>(null);
  const [rateCards, setRateCards] = useState<RateCard[]>([]);
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [editing, setEditing] = useState<EditingState>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: sessionData } = await supabase.auth.getUser();
      const userId = sessionData.user?.id;
      if (!userId) return;

      const preferredId = localStorage.getItem('my_talent_id');
      if (preferredId) {
        const { data: celebs } = await supabase.from('celebrities').select('*').eq('id', preferredId).limit(1);
        const celeb = celebs?.[0] ?? null;
        setProfile(celeb);
        if (celeb) {
          await reloadRateCards(celeb.id);
          return;
        }
      }

      const { data: celebs } = await supabase.from('celebrities').select('*').limit(1);
      const celeb = celebs?.[0] ?? null; // fallback demo
      setProfile(celeb);

      if (celeb) {
        await reloadRateCards(celeb.id);
      }
    })();
  }, []);

  async function reloadRateCards(celebrityId: string) {
    const { data: cards, error } = await supabase
      .from('rate_cards')
      .select('*')
      .eq('celebrity_id', celebrityId)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Failed to fetch rate cards', error);
    }
    setRateCards(cards || []);
  }

  const minMax = useMemo(() => {
    if (rateCards.length === 0) return [0, 0];
    const min = Math.min(...rateCards.map(rc => rc.price));
    const max = Math.max(...rateCards.map(rc => rc.price));
    return [min, max];
  }, [rateCards]);

  const startCreate = () => {
    if (!profile) return;
    setEditing({
      // @ts-expect-error creating a temporary item client-side
      id: undefined,
      celebrity_id: profile.id,
      service_type: '',
      description: '',
      price: 0,
      duration: '',
      active: true,
      // @ts-expect-error not needed for form
      created_at: '',
      isNew: true,
    });
  };

  const startEdit = (rc: RateCard) => setEditing({ ...rc });
  const cancelEdit = () => setEditing(null);

  async function saveEditing() {
    if (!editing || !profile) return;
    setSaving(true);
    try {
      if (editing.isNew) {
        const { error } = await supabase.from('rate_cards').insert({
          celebrity_id: profile.id,
          service_type: editing.service_type,
          description: editing.description,
          price: editing.price,
          duration: editing.duration,
          active: true,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('rate_cards')
          .update({
            service_type: editing.service_type,
            description: editing.description,
            price: editing.price,
            duration: editing.duration,
          })
          .eq('id', editing.id);
        if (error) throw error;
      }
      await reloadRateCards(profile.id);
      setEditing(null);
    } catch (e) {
      // eslint-disable-next-line no-alert
      alert('Failed to save rate card');
    } finally {
      setSaving(false);
    }
  }

  async function deleteRateCard(rc: RateCard) {
    if (!profile) return;
    if (!confirm('Delete this rate card?')) return;
    const { error } = await supabase.from('rate_cards').delete().eq('id', rc.id);
    if (error) {
      // eslint-disable-next-line no-alert
      alert('Failed to delete');
    } else {
      await reloadRateCards(profile.id);
    }
  }

  // Local verification request storage (demo)
  const verificationKey = profile ? `verification_${profile.id}` : '';
  const [verificationNote, setVerificationNote] = useState('');
  const [verificationSubmitted, setVerificationSubmitted] = useState(false);

  useEffect(() => {
    if (!verificationKey) return;
    const raw = localStorage.getItem(verificationKey);
    setVerificationSubmitted(!!raw);
  }, [verificationKey]);

  const submitVerification = () => {
    if (!verificationKey) return;
    localStorage.setItem(verificationKey, JSON.stringify({ note: verificationNote, at: new Date().toISOString() }));
    setVerificationSubmitted(true);
    setVerificationNote('');
  };

  const ig = profile?.instagram_followers ?? Math.round((profile?.followers ?? 0) * 0.6);
  const tt = profile?.tiktok_followers ?? Math.round((profile?.followers ?? 0) * 0.4);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Talent Dashboard</h1>
          <select value={currency} onChange={(e) => setCurrency(e.target.value as SupportedCurrency)} className="px-3 py-2 border rounded-lg">
            {SUPPORTED_CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {!profile ? (
          <div className="bg-white p-6 rounded-xl shadow">Loading profile…</div>
        ) : (
          <div className="space-y-6">
            {/* Profile summary & analytics */}
            <div className="bg-white p-6 rounded-xl shadow">
              <div className="flex items-center gap-4 mb-4">
                <img src={profile.avatar_url} alt={profile.name} className="w-16 h-16 rounded-full object-cover" />
                <div>
                  <div className="text-lg font-semibold">{profile.name}</div>
                  <div className="text-sm text-gray-600">{profile.bio}</div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-xs text-gray-500">Instagram</div>
                  <div className="text-lg font-semibold">{ig.toLocaleString()}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-xs text-gray-500">TikTok</div>
                  <div className="text-lg font-semibold">{tt.toLocaleString()}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-xs text-gray-500">Engagement Rate</div>
                  <div className="text-lg font-semibold">{profile.engagement_rate}%</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-xs text-gray-500">Trending Score</div>
                  <div className="text-lg font-semibold">{profile.trending_score}</div>
                </div>
              </div>
            </div>

            {/* Verification submission */}
            <div className="bg-white p-6 rounded-xl shadow">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Profile Verification</h2>
                {verificationSubmitted && <span className="text-xs text-green-600">Submitted</span>}
              </div>
              {verificationSubmitted ? (
                <p className="text-sm text-gray-600">Your verification request has been submitted. Our team will review it shortly.</p>
              ) : (
                <div className="space-y-3">
                  <textarea
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Provide links to official pages, press mentions, or ID details for verification."
                    value={verificationNote}
                    onChange={(e) => setVerificationNote(e.target.value)}
                    rows={3}
                  />
                  <button onClick={submitVerification} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Submit Verification</button>
                </div>
              )}
            </div>

            {/* Rate cards with CRUD */}
            <div className="bg-white p-6 rounded-xl shadow">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Your Rate Cards</h2>
                <div className="flex items-center gap-3">
                  <div className="text-sm text-gray-600">Range: {formatCurrency(minMax[0], currency)} - {formatCurrency(minMax[1], currency)}</div>
                  <button onClick={startCreate} className="px-3 py-2 bg-blue-600 text-white rounded-lg">Add</button>
                </div>
              </div>

              {editing && (
                <div className="mb-4 border rounded-lg p-4 bg-slate-50">
                  <div className="grid md:grid-cols-4 gap-3 mb-3">
                    <input
                      className="px-3 py-2 border rounded-lg"
                      placeholder="Service type"
                      value={editing.service_type}
                      onChange={(e) => setEditing({ ...editing, service_type: e.target.value })}
                    />
                    <input
                      className="px-3 py-2 border rounded-lg"
                      placeholder="Duration"
                      value={editing.duration}
                      onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                    />
                    <input
                      type="number"
                      className="px-3 py-2 border rounded-lg"
                      placeholder="Price (USD)"
                      value={editing.price}
                      onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    />
                    <input
                      className="px-3 py-2 border rounded-lg md:col-span-1"
                      placeholder="Short description"
                      value={editing.description}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={saveEditing} disabled={saving} className="px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50">{saving ? 'Saving…' : 'Save'}</button>
                    <button onClick={cancelEdit} className="px-4 py-2 border rounded-lg">Cancel</button>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                {rateCards.map(rc => (
                  <div key={rc.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{rc.service_type}</div>
                        <div className="text-sm text-gray-600">{rc.duration}</div>
                      </div>
                      <div className="font-semibold">{formatCurrency(rc.price, currency)}</div>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">{rc.description}</div>
                    <div className="flex items-center gap-2 mt-3">
                      <button onClick={() => startEdit(rc)} className="px-3 py-1 border rounded-lg">Edit</button>
                      <button onClick={() => deleteRateCard(rc)} className="px-3 py-1 border rounded-lg text-red-600">Delete</button>
                    </div>
                  </div>
                ))}
                {rateCards.length === 0 && (
                  <div className="text-sm text-gray-600">No active rate cards.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
