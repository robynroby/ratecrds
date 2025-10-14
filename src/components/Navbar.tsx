import { Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SUPPORTED_CURRENCIES, SupportedCurrency } from '../lib/currency';

interface NavbarProps {
  selectedCurrency?: SupportedCurrency;
  onCurrencyChange?: (currency: SupportedCurrency) => void;
}

export function Navbar({ selectedCurrency, onCurrencyChange }: NavbarProps) {
  const navigate = useNavigate();

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <button className="flex items-center gap-3" onClick={() => navigate('/') }>
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-xl shadow-lg">
              <Sparkles className="text-white" size={28} />
            </div>
            <div className="text-left">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent block">TalentRates</span>
              <span className="text-xs text-gray-600">Transparent Celebrity Bookings</span>
            </div>
          </button>

          <nav className="flex items-center gap-2 sm:gap-3">
            {typeof selectedCurrency !== 'undefined' && onCurrencyChange && (
              <div className="relative mr-2">
                <select
                  value={selectedCurrency}
                  onChange={(e) => onCurrencyChange(e.target.value as SupportedCurrency)}
                  className="pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  {SUPPORTED_CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>{cur}</option>
                  ))}
                </select>
              </div>
            )}
            <button className="text-gray-700 hover:text-blue-600 font-medium transition-colors text-sm px-2 py-2" onClick={() => navigate('/')}>Home</button>
            <button className="text-gray-700 hover:text-blue-600 font-medium transition-colors text-sm px-2 py-2" onClick={() => navigate('/brands')}>Brands</button>
            <button className="text-gray-700 hover:text-blue-600 font-medium transition-colors text-sm px-2 py-2" onClick={() => navigate('/talent')}>Talent</button>
            <button className="text-gray-700 hover:text-blue-600 font-medium transition-colors text-sm px-2 py-2" onClick={() => navigate('/talent/join')}>Join</button>
            <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg text-sm" onClick={() => navigate('/auth')}>
              Sign In / Up
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
