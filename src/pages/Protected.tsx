import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function Protected({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      if (!data.session) {
        navigate('/auth');
        return;
      }
      setAuthorized(true);
    })();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  if (!authorized) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    // also some changes for this file have ocurred
  }

  return <>{children}</>;
}
