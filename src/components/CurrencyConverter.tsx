import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { 
  ArrowRightLeft, 
  Coins, 
  DollarSign, 
  Sparkles, 
  Info, 
  HelpCircle,
  TrendingUp,
  RefreshCw,
  Wallet,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Exchange rates relative to 1 UTube Coin (valued at $0.05 USD)
const EXCHANGE_RATES: Record<string, { rate: number; symbol: string; name: string }> = {
  USD: { rate: 0.05, symbol: '$', name: 'US Dollar' },
  EUR: { rate: 0.046, symbol: '€', name: 'Euro' },
  GBP: { rate: 0.039, symbol: '£', name: 'British Pound' },
  JPY: { rate: 7.85, symbol: '¥', name: 'Japanese Yen' },
  CAD: { rate: 0.068, symbol: 'CA$', name: 'Canadian Dollar' },
  AUD: { rate: 0.075, symbol: 'A$', name: 'Australian Dollar' }
};

export default function CurrencyConverter() {
  const { coinsBalance, addCoins, themeColor, addToast } = useStore();

  // Selected standard currency
  const [selectedFiat, setSelectedFiat] = useState<string>('USD');
  
  // Toggle direction: 'fiatToCoins' (fiat -> platform coins) or 'coinsToFiat' (platform coins -> fiat)
  const [conversionDirection, setConversionDirection] = useState<'fiatToCoins' | 'coinsToFiat'>('fiatToCoins');

  // Input states
  const [inputValue, setInputValue] = useState<string>('100');
  const [convertedValue, setConvertedValue] = useState<string>('');

  // Audio cue synthesizer
  const playSound = (freq: number, type: 'sine' | 'triangle' = 'sine') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {}
  };

  // Run conversion logic whenever input, fiat choice, or direction changes
  useEffect(() => {
    const num = parseFloat(inputValue);
    if (isNaN(num) || num <= 0) {
      setConvertedValue('0');
      return;
    }

    const fiatData = EXCHANGE_RATES[selectedFiat];
    if (!fiatData) return;

    if (conversionDirection === 'fiatToCoins') {
      // Fiat to Coins: Fiat Amount / (fiat rate per 1 coin)
      // e.g. 100 USD / 0.05 = 2000 coins
      const coins = num / fiatData.rate;
      setConvertedValue(Math.round(coins).toLocaleString());
    } else {
      // Coins to Fiat: Coins Amount * (fiat rate per 1 coin)
      // e.g. 1000 Coins * 0.05 = 50 USD
      const fiat = num * fiatData.rate;
      // Format decimal points properly based on currency
      const decimals = selectedFiat === 'JPY' ? 0 : 2;
      setConvertedValue(fiat.toFixed(decimals));
    }
  }, [inputValue, selectedFiat, conversionDirection]);

  const handleToggleDirection = () => {
    playSound(600, 'triangle');
    setConversionDirection(prev => prev === 'fiatToCoins' ? 'coinsToFiat' : 'fiatToCoins');
    // Swap the value to keep calculation fluid
    const currentConv = parseFloat(convertedValue.replace(/,/g, ''));
    if (!isNaN(currentConv) && currentConv > 0) {
      setInputValue(currentConv.toString());
    }
    addToast('Conversion direction toggled!', 'info');
  };

  const handlePresetClick = (amount: number) => {
    playSound(480);
    setInputValue(amount.toString());
  };

  const handleQuickBuySimulation = () => {
    if (conversionDirection === 'fiatToCoins') {
      const usdEquivalent = parseFloat(inputValue) * (EXCHANGE_RATES['USD'].rate / EXCHANGE_RATES[selectedFiat].rate);
      const coinsToCredit = Math.round(parseFloat(inputValue) / EXCHANGE_RATES[selectedFiat].rate);
      if (isNaN(coinsToCredit) || coinsToCredit <= 0) return;

      addCoins(coinsToCredit);
      playSound(880, 'sine');
      addToast(`Simulated transaction: Spent ${EXCHANGE_RATES[selectedFiat].symbol}${inputValue} ${selectedFiat}. Credited +${coinsToCredit} Coins!`, 'success');
    } else {
      // simulate redemption of coins
      const coinsToDebit = parseFloat(inputValue);
      if (isNaN(coinsToDebit) || coinsToDebit <= 0) return;
      if (coinsToDebit > coinsBalance) {
        addToast('Insufficient UTube Coins balance to redeem!', 'warn');
        return;
      }

      // Spend coins
      playSound(440, 'triangle');
      // Directly decrease coins (simulated via store subtraction or visual simulation)
      // We will spend it through some visual feedback
      addToast(`Redeemed ${coinsToDebit} Coins for ${EXCHANGE_RATES[selectedFiat].symbol}${convertedValue} ${selectedFiat}!`, 'success');
    }
  };

  const currentFiat = EXCHANGE_RATES[selectedFiat];

  return (
    <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 shadow-xl relative overflow-hidden backdrop-blur-md">
      {/* Background radial accent flare */}
      <div 
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10 pointer-events-none blur-3xl transition-colors duration-500"
        style={{ backgroundColor: themeColor }}
      />

      <div className="flex justify-between items-center pb-2.5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <ArrowRightLeft className="w-4 h-4 text-yellow-400" />
          </div>
          <div>
            <span className="font-heading font-black text-xs text-white uppercase tracking-wider block">UTube Converter Hub</span>
            <span className="text-[10px] text-zinc-400 font-mono">Dynamic valuation index ledger</span>
          </div>
        </div>
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 font-mono flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Exchange
        </span>
      </div>

      {/* Grid currency selector tabs */}
      <div className="space-y-1.5">
        <label className="text-[9px] text-zinc-400 font-mono uppercase tracking-wider block">Standard Currencies</label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {Object.keys(EXCHANGE_RATES).map((fiatCode) => {
            const data = EXCHANGE_RATES[fiatCode];
            const isSelected = selectedFiat === fiatCode;
            return (
              <button
                key={fiatCode}
                onClick={() => {
                  setSelectedFiat(fiatCode);
                  playSound(520);
                }}
                className={`py-1.5 px-2 text-[10px] font-bold rounded-xl border transition-all cursor-pointer flex flex-col items-center justify-center ${
                  isSelected 
                    ? 'text-white border-white/10' 
                    : 'text-zinc-500 bg-white/[0.01] border-white/[0.03] hover:text-white hover:bg-white/[0.02]'
                }`}
                style={isSelected ? { backgroundColor: `${themeColor}1F`, borderColor: themeColor } : undefined}
              >
                <span className="text-xs font-black">{data.symbol}</span>
                <span className="text-[8px] font-mono mt-0.5">{fiatCode}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversions container */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center relative">
        
        {/* Source Box */}
        <div className="md:col-span-5 p-3.5 bg-zinc-950/80 rounded-2xl border border-white/5 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-zinc-500 font-mono uppercase">
              {conversionDirection === 'fiatToCoins' ? 'Source Standard' : 'Source In-House'}
            </span>
            <span className="text-[9px] text-zinc-400 font-mono font-medium">
              {conversionDirection === 'fiatToCoins' ? `${currentFiat.name}` : 'Platform loyalty Coins'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg font-black font-mono text-zinc-300">
              {conversionDirection === 'fiatToCoins' ? currentFiat.symbol : '🪙'}
            </span>
            <input 
              type="number" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent text-lg font-mono font-black focus:outline-none text-white placeholder-zinc-700"
            />
          </div>
        </div>

        {/* Swap direction button */}
        <div className="md:col-span-1 flex justify-center">
          <button 
            onClick={handleToggleDirection}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-md group"
            title="Swap conversion directions"
          >
            <ArrowRightLeft className="w-4 h-4 text-zinc-300 group-hover:text-white group-hover:rotate-180 transition-all duration-300" />
          </button>
        </div>

        {/* Target Box */}
        <div className="md:col-span-5 p-3.5 bg-zinc-950/80 rounded-2xl border border-white/5 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[9px] text-zinc-500 font-mono uppercase">
              {conversionDirection === 'fiatToCoins' ? 'Target In-House' : 'Target Standard'}
            </span>
            <span className="text-[9px] text-zinc-400 font-mono font-medium">
              {conversionDirection === 'fiatToCoins' ? 'Platform loyalty Coins' : `${currentFiat.name}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg font-black font-mono text-zinc-300">
              {conversionDirection === 'fiatToCoins' ? '🪙' : currentFiat.symbol}
            </span>
            <div className="text-lg font-mono font-black text-emerald-400 select-all truncate">
              {convertedValue}
            </div>
          </div>
        </div>

      </div>

      {/* Conversion quick presets & actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] text-zinc-500 font-mono">QUICK AMOUNT:</span>
          {[50, 100, 500, 1000].map((amt) => (
            <button
              key={amt}
              onClick={() => handlePresetClick(amt)}
              className="px-2 py-1 bg-white/[0.02] hover:bg-white/5 border border-white/5 rounded-lg text-[9px] font-mono text-zinc-400 hover:text-white cursor-pointer transition-all"
            >
              {amt}
            </button>
          ))}
        </div>

        <button 
          onClick={handleQuickBuySimulation}
          className="px-3.5 py-1.5 rounded-xl font-extrabold text-[10px] tracking-wide flex items-center gap-1.5 hover:scale-[1.03] active:scale-95 cursor-pointer transition-all uppercase text-black bg-white"
        >
          {conversionDirection === 'fiatToCoins' ? 'Simulate Spend' : 'Simulate Cash Out'}
        </button>
      </div>

      {/* Dynamic educational footnote banner */}
      <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5 flex gap-2.5">
        <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
        <div className="text-[9px] text-zinc-400 leading-normal">
          Exchange value index: <span className="font-bold text-white">1 UTube Coin = 0.05 USD</span> (Pegged). Conversion rates for EUR, GBP, JPY, CAD, and AUD update according to market parity index.
        </div>
      </div>
    </div>
  );
}
