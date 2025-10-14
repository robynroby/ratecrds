import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { seedDatabase } from '../lib/seed-data';

export function TalentOnboarding() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [profile, setProfile] = useState({
    name: '',
    bio: '',
    avatar_url: '',
    category_id: '',
  });
  const [rate, setRate] = useState({
    service_type: 'Instagram Post',
    price: 0,
    duration: '1 post',
    description: '',
  });
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    (async () => {
      setCategoriesLoading(true);
      try {
        await seedDatabase();
        const { data } = await supabase.from('categories').select('id, name').order('name');
        setCategories(data || []);
      } catch (_) {
        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const slug = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const { data: insertedCeleb, error: celebError } = await supabase
        .from('celebrities')
        .insert({
          name: profile.name,
          slug,
          bio: profile.bio,
          avatar_url: profile.avatar_url,
          category_id: profile.category_id,
          verified: false,
          followers: 0,
          engagement_rate: 0,
          trending_score: 0,
        })
        .select()
        .single();

      if (celebError || !insertedCeleb) throw celebError;

      const { error: rateError } = await supabase.from('rate_cards').insert({
        celebrity_id: insertedCeleb.id,
        service_type: rate.service_type,
        description: rate.description,
        price: rate.price,
        duration: rate.duration,
        active: true,
      });
      if (rateError) throw rateError;

      localStorage.setItem('my_talent_id', insertedCeleb.id);
      navigate('/talent');
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert('Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Join as Talent</h1>
        <div className="w-full bg-gradient-to-br from-blue-50 to-indigo-50 p-1 rounded-3xl shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 md:p-8 rounded-2xl">
            <div className="grid gap-4">
              <input className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Full name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
              <textarea className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Short bio" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} rows={3} />
              <input className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Avatar URL" value={profile.avatar_url} onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })} />
              <select className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" value={profile.category_id} onChange={(e) => setProfile({ ...profile, category_id: e.target.value })} required disabled={categoriesLoading}>
                <option value="">{categoriesLoading ? 'Loading categories…' : 'Select category'}</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="border-t pt-4">
              <h2 className="text-lg font-semibold mb-3">First Rate Card</h2>
              <div className="grid gap-3">
                <input className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Service type" value={rate.service_type} onChange={(e) => setRate({ ...rate, service_type: e.target.value })} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input type="number" className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Price (USD)" value={rate.price} onChange={(e) => setRate({ ...rate, price: Number(e.target.value) })} />
                  <input className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Duration" value={rate.duration} onChange={(e) => setRate({ ...rate, duration: e.target.value })} />
                </div>
                <input className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Short description" value={rate.description} onChange={(e) => setRate({ ...rate, description: e.target.value })} />
              </div>
            </div>

            <button type="submit" disabled={loading || categoriesLoading} className="px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg disabled:opacity-50 shadow-md hover:shadow-lg">{loading ? 'Creating…' : 'Create profile'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
