import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { playSfx, setSfxEnabled, sfxEnabled } from '../../core/audio/sfx';
import { AppView } from '../../types';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  mathOpen: boolean;
  onToggleMath: () => void;
  onOpenWelcome: () => void;
  budgetRatio: number;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; sub: string }> = [
  { id: 'planner', label: 'Basket', sub: 'Items' },
  { id: 'compare', label: 'Compare', sub: 'Stores' },
  { id: 'balancer', label: 'Balance', sub: 'Budget' },
  { id: 'aisle', label: 'Aisle Mode', sub: 'Checklist' },
];

export function TopBar({
  activeView,
  onSelectView,
  mathOpen,
  onToggleMath,
  onOpenWelcome,
  budgetRatio,
}: TopBarProps) {
  const [soundOn, setSoundOn] = useState(sfxEnabled());
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSfxEnabled(next);
    if (next) playSfx('ok');
  };
  const moodEmoji = budgetRatio >= 1 ? '😿' : budgetRatio > 0.85 ? '😼' : '😺';

  return (
    <header className="no-print sticky top-0 z-30 bg-white shadow-[0_6px_16px_rgba(80,90,150,0.12)]">
      {/* Iconic pastel tindahan awning strip */}
      <div className="pabili-awning pabili-awning-scallops" aria-hidden="true" />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-3.5 pb-2.5 sm:gap-6 sm:px-6 lg:px-8">
        {/* Brand cat button + wordmark */}
        <button
          type="button"
          onClick={onOpenWelcome}
          title="Back to Pabili welcome screen"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-[14px] border-2 border-[#E8C95C] border-b-4 bg-[#FFE9A0] text-2xl transition-transform group-active:translate-y-0.5"
          >
            {moodEmoji}
          </span>
          <span className="font-display text-2xl font-extrabold leading-none text-[#3F5FA8]">
            Pabili
          </span>
        </button>

        {/* Segmented pastel tabs (desktop) */}
        <nav
          aria-label="Main navigation"
          className="hidden md:grid grid-cols-4 gap-1 rounded-[14px] bg-[#E6EEF9] p-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[42px] rounded-[11px] px-4 py-1 flex flex-col items-center justify-center leading-tight whitespace-nowrap cursor-pointer transition-all ${
                  isActive
                    ? 'bg-[#CFE3FF] text-[#26324A] shadow-[inset_0_0_0_2px_#8FB4EE]'
                    : 'text-[#55637F] hover:text-[#26324A] hover:bg-white/60'
                }`}
              >
                <span className="font-display text-sm font-extrabold">{item.label}</span>
                <span className="text-[10px] font-bold opacity-80">{item.sub}</span>
              </button>
            );
          })}
        </nav>

        {/* Math Inspector primary action */}
                <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn click sounds off' : 'Turn click sounds on'}
          title={soundOn ? 'Click sounds on' : 'Click sounds off'}
          className="pabili-btn pabili-btn-lav ml-auto h-10 w-10 shrink-0 justify-center p-0 cursor-pointer"
        >
          {soundOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile tabs */}
      <nav
        aria-label="Mobile navigation"
        className="grid md:hidden grid-cols-4 gap-1 px-2 pb-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`min-h-[40px] rounded-[11px] py-1 px-1 flex flex-col items-center justify-center leading-tight whitespace-nowrap cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#CFE3FF] text-[#26324A] shadow-[inset_0_0_0_2px_#8FB4EE]'
                  : 'bg-[#F3F8FF] text-[#55637F]'
              }`}
            >
              <span className="font-display text-xs font-extrabold">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
