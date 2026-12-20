import { useState } from 'react';
import { AppView } from '../../types';

interface WelcomeFrontProps {
  itemCount: number;
  onStart: (targetView?: AppView) => void;
}

export function WelcomeFront({ itemCount, onStart }: WelcomeFrontProps) {
  const defaultMsg =
    itemCount > 0
      ? `You have ${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your basket!`
      : 'Hi there! What are we buying today?';

  const [bubbleText, setBubbleText] = useState(defaultMsg);
  const [popping, setPopping] = useState(false);

  const say = (text: string) => {
    setBubbleText(text);
    setPopping(true);
    setTimeout(() => setPopping(false), 320);
  };

  return (
    <div className="pabili-front-bg min-h-[100dvh] flex items-center justify-center p-5">
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-[28px] bg-white pt-10 pb-7 px-6 text-center shadow-[0_18px_40px_rgba(80,90,150,0.22)]">
        {/* Iconic pink & white tindahan awning */}
        <div className="pabili-awning pabili-awning-scallops absolute inset-x-0 top-0" />

        {/* Speech bubble */}
        <div
          aria-live="polite"
          className={`inline-block rounded-full border-2 border-[#B3A2EE] bg-white px-4 py-1.5 font-display text-sm font-extrabold text-[#26324A] transition-transform duration-150 ${
            popping ? 'scale-105' : 'scale-100'
          }`}
        >
          {bubbleText}
        </div>

        {/* Three interactive Pabili store cats */}
        <svg
          className="mx-auto mt-1 block w-full max-w-[320px] overflow-visible"
          viewBox="0 0 340 185"
          role="group"
          aria-label="Three Pabili store cats"
        >
          <ellipse cx="170" cy="171" rx="136" ry="11" fill="#E6EEF9" />

          {/* Left cat */}
          <g
            className="pabili-cat"
            tabIndex={0}
            role="button"
            aria-label="Left cat"
            onClick={() => say('Set your budget cap first!')}
            onMouseEnter={() => say('Set your budget cap first!')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                say('Set your budget cap first!');
              }
            }}
          >
            <ellipse cx="70" cy="138" rx="28" ry="26" fill="#FFFDF8" stroke="#5C4033" strokeWidth="1.8" />
            <path
              d="M49 98 L45 75 L63 89Z M91 98 L95 75 L77 89Z"
              fill="#FFFDF8"
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <ellipse cx="70" cy="106" rx="25" ry="21" fill="#FFFDF8" stroke="#5C4033" strokeWidth="1.8" />
            <path
              d="M57 104q3-4 6 0M77 104q3-4 6 0M67 110q3 3 6 0"
              fill="none"
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <ellipse cx="53" cy="110" rx="4" ry="2.4" fill="#FDA4AF" />
            <ellipse cx="87" cy="110" rx="4" ry="2.4" fill="#FDA4AF" />
            <circle cx="70" cy="136" r="11" fill="#FFE9A0" stroke="#5C4033" strokeWidth="1.6" />
            <text x="70" y="140" textAnchor="middle" fontSize="11" fontWeight="800" fill="#26324A">
              ₱
            </text>
          </g>

          {/* Right cat */}
          <g
            className="pabili-cat pabili-cat-3"
            tabIndex={0}
            role="button"
            aria-label="Right cat"
            onClick={() => say('Compare prices across every store!')}
            onMouseEnter={() => say('Compare prices across every store!')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                say('Compare prices across every store!');
              }
            }}
          >
            <ellipse cx="268" cy="138" rx="27" ry="26" fill="#F3F4F6" stroke="#5C4033" strokeWidth="1.8" />
            <path
              d="M247 98 L243 75 L261 89Z"
              fill="#F3F4F6"
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M289 98 L293 75 L275 89Z"
              fill="#FDBA74"
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <ellipse cx="268" cy="106" rx="24" ry="20" fill="#F3F4F6" stroke="#5C4033" strokeWidth="1.8" />
            <circle cx="258" cy="103" r="2.4" fill="#5C4033" />
            <circle cx="278" cy="103" r="2.4" fill="#5C4033" />
            <path d="M265 110q3 3 6 0" fill="none" stroke="#5C4033" strokeWidth="1.6" strokeLinecap="round" />
            <ellipse cx="252" cy="109" rx="4" ry="2.3" fill="#FDA4AF" />
            <ellipse cx="284" cy="109" rx="4" ry="2.3" fill="#FDA4AF" />
            <rect x="292" y="133" width="21" height="27" rx="3" fill="#CFE3FF" stroke="#5C4033" strokeWidth="1.5" />
            <rect x="237" y="136" width="18" height="22" rx="4" fill="#FFE9A0" stroke="#5C4033" strokeWidth="1.5" />
            <rect x="240" y="143" width="12" height="6" rx="2" fill="#D97706" />
          </g>

          {/* Center cat holding basket */}
          <g
            className="pabili-cat pabili-cat-2"
            tabIndex={0}
            role="button"
            aria-label="Center cat"
            onClick={() => say('Tap Start to plan your grocery trip!')}
            onMouseEnter={() => say('Tap Start to plan your grocery trip!')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                say('Tap Start to plan your grocery trip!');
              }
            }}
          >
            <path
              d="M142 74 L136 44 L159 60Z M198 74 L204 44 L181 60Z"
              fill="#FDBA74"
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <ellipse cx="170" cy="82" rx="31" ry="26" fill="#FDBA74" stroke="#5C4033" strokeWidth="1.8" />
            <path d="M164 58v7M170 57v9M176 58v7" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="170" cy="89" rx="13" ry="9" fill="#FFFBEB" />
            <path
              d="M154 80q4-5 8 0M178 80q4-5 8 0M166 90q4 4 8 0"
              fill="none"
              stroke="#5C4033"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <ellipse cx="149" cy="87" rx="4.8" ry="2.7" fill="#FDA4AF" />
            <ellipse cx="191" cy="87" rx="4.8" ry="2.7" fill="#FDA4AF" />
            <path
              d="M117 110 L223 110 L211 160 Q209 166 202 166 L138 166 Q131 166 129 160Z"
              fill="#FFE9A0"
              stroke="#5C4033"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <rect x="112" y="105" width="116" height="12" rx="6" fill="#D97706" stroke="#5C4033" strokeWidth="1.8" />
            <rect x="136" y="128" width="68" height="24" rx="8" fill="#fff" stroke="#5C4033" strokeWidth="1.5" />
            <text x="170" y="144" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#26324A">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </text>
            <ellipse cx="151" cy="108" rx="8" ry="5.5" fill="#FDBA74" stroke="#5C4033" strokeWidth="1.6" />
            <ellipse cx="189" cy="108" rx="8" ry="5.5" fill="#FDBA74" stroke="#5C4033" strokeWidth="1.6" />
          </g>
        </svg>

        <h1 className="mt-2 font-display text-[3.1rem] font-extrabold leading-none text-[#3F5FA8]">
          Pabili
        </h1>
        <p className="mt-1 text-base font-bold text-[#55637F]">
          Plan your basket before you spend.
        </p>

        <p className="mt-4 mb-2 text-xs font-bold text-[#55637F]">
          Jump straight to a section:
        </p>
        <div className="mb-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => onStart('planner')}
            className="pabili-btn pabili-btn-lav px-3.5 py-2 text-xs cursor-pointer"
          >
            🛒 Basket
          </button>
          <button
            type="button"
            onClick={() => onStart('compare')}
            className="pabili-btn pabili-btn-sky px-3.5 py-2 text-xs cursor-pointer"
          >
            🏪 Compare
          </button>
          <button
            type="button"
            onClick={() => onStart('balancer')}
            className="pabili-btn pabili-btn-mint px-3.5 py-2 text-xs cursor-pointer"
          >
            ⚖️ Balance
          </button>
          <button
            type="button"
            onClick={() => onStart('aisle')}
            className="pabili-btn pabili-btn-pink px-3.5 py-2 text-xs cursor-pointer"
          >
            🧺 Shop Mode
          </button>
        </div>

        <button
          type="button"
          onClick={() => onStart('planner')}
          className="pabili-btn w-full min-h-[56px] text-lg cursor-pointer"
        >
          {itemCount > 0 ? 'Continue my basket' : 'Start planning'}
        </button>

        <p className="mt-3.5 text-xs font-semibold text-[#55637F]">
          Sample estimated prices for budget planning only.
        </p>
      </div>
    </div>
  );
}
