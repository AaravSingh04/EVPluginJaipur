import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  GitBranch,
  Layers,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { Language } from '../types';

interface UxCaseStudyModalProps {
  lang: Language;
  onClose: () => void;
}

export const UxCaseStudyModal: React.FC<UxCaseStudyModalProps> = ({ lang, onClose }) => {
  const [activeTab, setActiveTab] = useState<'funnel' | 'sitemap' | 'roadmap' | 'heart'>('funnel');

  const funnelRows = [
    {
      stage: 'App Open / Map View',
      users: '40,000',
      dropoff: '—',
      cause: 'Unverified status markers; no heat/shade context',
      fix: 'Semantic Green (verified) vs Amber (predicted) map + Jaipur shade/AC filters',
    },
    {
      stage: 'Station Search & Filter',
      users: '26,000',
      dropoff: '35%',
      cause: 'English-only technical terms; poor amenity discovery',
      fix: 'Bilingual EN/हिंदी search + progressive filters + plain plug explanations',
    },
    {
      stage: 'Charger Reservation / Arrival',
      users: '12,000',
      dropoff: '54%',
      cause: 'Occupied/broken bays, petrol ICEing, weak basement signal',
      fix: 'Live verification timestamps, ICEing marshal alert, cached offline basement data',
    },
    {
      stage: 'Plug-in & Handshake',
      users: '7,500',
      dropoff: '37.5%',
      cause: '10-digit ID typing, ₹1,000 forced wallet preload, ₹499 preselected pass, UPI errors',
      fix: 'One-Scan QR + manual fallback, direct UPI/Fleet billing, ethical unchecked checkout',
    },
    {
      stage: 'Completed Charge & Receipt',
      users: '4,750 (11.9%)',
      dropoff: '36.7%',
      cause: 'Unexplained 45°C thermal slowdown & cryptic OCPP error codes',
      fix: 'Jaipur Heat Intelligence + 3-part guided recovery + instant GST receipt',
    },
  ];

  const roadmapPhases = [
    {
      phase: 'Phase 1 • Months 0–2 (Foundation & Trust)',
      rice: 'High Impact / Low-Med Effort',
      items: [
        'One-Scan QR plug-in with bay-list fallback (eliminates 10-digit ID entry)',
        'Ethical pay-per-session UPI checkout (removes ₹1,000 wallet lock & preselected ₹499 pass)',
        'Honest Green vs Amber vs Red vs Grey charger verification timestamps',
        '4-tab navigation (Explore, Bookings, Charging, Profile) + instant EN/हिंदी toggle',
      ],
    },
    {
      phase: 'Phase 2 • Months 2–4 (Jaipur Context & Fleet)',
      rice: 'High Impact / Medium Effort',
      items: [
        'AI Predictive Availability (amber confidence-scored forecast, never disguised as green)',
        'Jaipur Heat Intelligence (45°C+ thermal throttling estimates + shaded hub routing)',
        'Basement Low-Network offline cache + idempotent payment lock',
        'B2B2C Fleet Driver mode with company direct billing & Hindi-first shortcuts',
      ],
    },
    {
      phase: 'Phase 3 • Months 4–6 (Intelligence & Retention)',
      rice: 'Med-High Impact / Higher Effort',
      items: [
        'Smart bollard lock integration & automated ICEing camera/guard dispatch',
        'Personalized vehicle charging curve calibration from historical sessions',
        'Corridor-aware trip top-up suggestions (Ajmer Rd NH-48, Sitapura, Amer)',
        'Optional loyalty perks without dark-pattern auto-enrollment',
      ],
    },
  ];

  const heartRows = [
    {
      metric: 'Happiness',
      signal: 'Post-session CSAT & perceived pricing/status honesty rating',
      baseline: 'Baseline: High complaint rate on hidden ₹499 pass & wrong status',
      target: 'Proposed Target: ≥ 4.4 / 5.0 CSAT (unmeasured prototype target)',
    },
    {
      metric: 'Engagement',
      signal: 'Map-to-detail views, filter usage, and saved Jaipur hubs per user',
      baseline: 'Baseline: 35% drop-off at Search & Filter',
      target: 'Proposed Target: ≤ 18% search drop-off; 2.2+ sessions/week for commuters',
    },
    {
      metric: 'Adoption',
      signal: 'Guest explorers completing first charge within 7 days',
      baseline: 'Baseline: Forced ₹1,000 wallet preload blocked first-time EV owners',
      target: 'Proposed Target: +35% lift in first-session conversion (illustrative target)',
    },
    {
      metric: 'Retention',
      signal: '30-day repeat charging rate (B2C commuters & B2B2C fleets)',
      baseline: 'Baseline: Repeat drivers switch to rival hubs after handshake failures',
      target: 'Proposed Target: ≥ 60% 30-day repeat usage across Jaipur hubs',
    },
    {
      metric: 'Task Success',
      signal: 'QR scan success, UPI first-try success, overall completion rate',
      baseline: 'Measured Legacy Baseline: 11.9% overall session completion (4,750 / 40,000)',
      target: 'Proposed Target: 28–35% end-to-end completion within 6 months',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'hi' ? 'प्रोडक्ट और UX डिज़ाइन रिपोर्ट' : 'EVPluginJaipur Redesign Strategy'}
      className="fixed inset-0 z-[600] flex items-center justify-center bg-[#252C29]/55 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E8E1] px-6 py-4">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-[#245C43] uppercase">
              {lang === 'hi'
                ? 'प्रोडक्ट मैनेजमेंट और UX आर्किटेक्चर'
                : 'Product Management & UX Architecture'}
            </span>
            <h2 className="text-lg font-semibold text-[#252C29]">
              {lang === 'hi'
                ? 'EVPluginJaipur — रीडिज़ाइन रणनीति व मूल्यांकन ढांचा'
                : 'EVPluginJaipur — Redesign Strategy & Validation Framework'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#777F78] hover:bg-[#F5F5EF]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#E5E8E1] bg-[#F5F5EF] px-6 py-2.5">
          {[
            {
              id: 'funnel',
              label: lang === 'hi' ? 'फ़नल और सिद्धांत' : 'Funnel & Principles',
              icon: BarChart3,
            },
            {
              id: 'sitemap',
              label: lang === 'hi' ? 'साइटमैप और फ्लो' : 'Sitemap & Decision Tree',
              icon: GitBranch,
            },
            {
              id: 'roadmap',
              label: lang === 'hi' ? '3-चरणीय रोडमैप (RICE)' : '3-Phase Roadmap (RICE)',
              icon: Layers,
            },
            {
              id: 'heart',
              label: lang === 'hi' ? 'HEART और टूल स्टैक' : 'HEART & 3-Pillar Stack',
              icon: Target,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#245C43] text-white'
                    : 'bg-white text-[#777F78] hover:text-[#252C29]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'funnel' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-[#252C29]">
                  Legacy Funnel Drop-off Analysis (11.9% Baseline Completion)
                </h3>
                <p className="mt-1 text-xs text-[#777F78]">
                  Every UX decision in this prototype targets a verified drop-off point in Jaipur’s 180+ hub network.
                </p>

                <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E8E1]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F5EF] text-[11px] font-semibold text-[#252C29] uppercase">
                      <tr>
                        <th className="px-4 py-3">Funnel Stage</th>
                        <th className="px-4 py-3">Users</th>
                        <th className="px-4 py-3">Drop-off</th>
                        <th className="px-4 py-3">Root Friction</th>
                        <th className="px-4 py-3">Redesigned Solution</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E8E1]">
                      {funnelRows.map((row) => (
                        <tr key={row.stage} className="bg-white">
                          <td className="px-4 py-3 font-semibold text-[#252C29]">{row.stage}</td>
                          <td className="px-4 py-3 font-medium">{row.users}</td>
                          <td className="px-4 py-3 font-semibold text-[#C83F39]">{row.dropoff}</td>
                          <td className="px-4 py-3 text-[#777F78]">{row.cause}</td>
                          <td className="px-4 py-3 text-[#245C43] font-medium">{row.fix}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dieter Rams, Gestalt, Nielsen Mapping */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                  <h4 className="text-xs font-semibold text-[#252C29] uppercase">Dieter Rams Applied</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#777F78]">
                    <li>• <strong>Honest:</strong> Green strictly reserved for verified live bays; amber for AI predictions.</li>
                    <li>• <strong>Understandable:</strong> Plain-language connector guides & 3-part error recovery.</li>
                    <li>• <strong>As little design as possible:</strong> 4 primary tabs, zero decorative clutter.</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                  <h4 className="text-xs font-semibold text-[#252C29] uppercase">Gestalt & Psychology</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#777F78]">
                    <li>• <strong>Proximity & Closure:</strong> Bay, speed, & ₹/kWh grouped cleanly per card.</li>
                    <li>• <strong>Least Effort:</strong> Guest discovery first; 1-scan QR skips 10-digit IDs.</li>
                    <li>• <strong>Curated Friction:</strong> Confirmation only on irreversible Stop Charging.</li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                  <h4 className="text-xs font-semibold text-[#252C29] uppercase">Nielsen Heuristics</h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#777F78]">
                    <li>• <strong>#1 System Status:</strong> Telemetry age, 44°C heat notice, basement offline lock.</li>
                    <li>• <strong>#5 Error Prevention:</strong> Idempotent payment lock & plug match badge.</li>
                    <li>• <strong>#9 Error Recovery:</strong> What / Why / Next Steps across all 12 scenarios.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sitemap' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-[#252C29]">
                  Application Sitemap (4 Primary Sections)
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      title: '1. Explore',
                      items: ['Jaipur Smart Map', 'Map / List Toggle', 'Progressive Filters', 'Station Detail & Reliability', 'Directions & Landmark Cues'],
                    },
                    {
                      title: '2. Bookings',
                      items: ['Active 15-Min Hold', 'Live Countdown', 'Plug-In Shortcut', 'Zero-Fee Cancel', 'ICEing & Expiry Recovery'],
                    },
                    {
                      title: '3. Charging',
                      items: ['One-Scan QR + Fallback', 'Transparent UPI / Fleet Checkout', 'Live Dashboard + Heat AI', 'GST Digital Receipt', 'Charging History'],
                    },
                    {
                      title: '4. Profile',
                      items: ['EN | हिंदी Live Toggle', 'Personal / Fleet Mode', 'EV Connector Setup', '12 Edge-Case Sandbox', 'Basement & Heat Sim'],
                    },
                  ].map((col) => (
                    <div key={col.title} className="rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                      <div className="text-xs font-semibold text-[#252C29]">{col.title}</div>
                      <ul className="mt-2 space-y-1 text-xs text-[#777F78]">
                        {col.items.map((it) => (
                          <li key={it}>• {it}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Decision Tree (Happy Path + Critical Edge Cases) */}
              <div>
                <h3 className="text-sm font-semibold text-[#252C29]">
                  Happy Path & Critical Edge-Case Decision Tree
                </h3>
                <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                  <svg viewBox="0 0 860 280" className="min-w-[680px] w-full">
                    {/* Happy Path Nodes */}
                    {[
                      { x: 20, y: 40, w: 145, title: '1. Explore Jaipur Map', sub: 'Green vs Amber pins', fill: '#252C29' },
                      { x: 195, y: 40, w: 145, title: '2. Station & Bay', sub: 'Verify live timestamp', fill: '#252C29' },
                      { x: 370, y: 40, w: 145, title: '3. One-Scan QR', sub: 'Auto-match EV plug', fill: '#252C29' },
                      { x: 545, y: 40, w: 145, title: '4. Ethical Checkout', sub: 'Direct UPI / Fleet', fill: '#252C29' },
                      { x: 720, y: 40, w: 125, title: '5. Live + Receipt', sub: 'Heat-aware ETA', fill: '#245C43' },
                    ].map((node, idx) => (
                      <g key={node.title}>
                        <rect x={node.x} y={node.y} width={node.w} height="56" rx="12" fill={node.fill} />
                        <text x={node.x + node.w / 2} y={node.y + 24} fill="#FFF" fontSize="11" fontWeight="700" textAnchor="middle">
                          {node.title}
                        </text>
                        <text x={node.x + node.w / 2} y={node.y + 41} fill="#E8F1EA" fontSize="10" textAnchor="middle">
                          {node.sub}
                        </text>
                        {idx < 4 && (
                          <line x1={node.x + node.w} y1={68} x2={node.x + node.w + 30} y2={68} stroke="#245C43" strokeWidth="2.5" />
                        )}
                      </g>
                    ))}

                    {/* Edge Case Branches */}
                    {[
                      { x: 195, y: 155, w: 145, title: 'Bay Blocked / Busy', sub: '₹0 cancel + reroute' },
                      { x: 370, y: 155, w: 145, title: 'QR Faded / Basement', sub: 'Bay picker + cache' },
                      { x: 545, y: 155, w: 145, title: 'UPI Fail / Pending', sub: 'Idempotent lock + retry' },
                      { x: 720, y: 155, w: 125, title: '45°C Heat / Trip', sub: 'Partial GST receipt' },
                    ].map((branch) => (
                      <g key={branch.title}>
                        <line x1={branch.x + branch.w / 2} y1={96} x2={branch.x + branch.w / 2} y2={155} stroke="#E5A13B" strokeWidth="2" strokeDasharray="4 4" />
                        <rect x={branch.x} y={branch.y} width={branch.w} height="56" rx="12" fill="#FFF" stroke="#E5A13B" strokeWidth="1.5" />
                        <text x={branch.x + branch.w / 2} y={branch.y + 24} fill="#252C29" fontSize="10.5" fontWeight="700" textAnchor="middle">
                          {branch.title}
                        </text>
                        <text x={branch.x + branch.w / 2} y={branch.y + 41} fill="#777F78" fontSize="9.5" textAnchor="middle">
                          {branch.sub}
                        </text>
                      </g>
                    ))}

                    <text x="20" y="252" fill="#777F78" fontSize="10.5" fontWeight="600">
                      {lang === 'hi'
                        ? 'हर त्रुटि स्थिति में 3-चरणीय समाधान: 1. क्या हुआ • 2. क्यों हुआ • 3. आगे क्या करें'
                        : 'Every edge branch enforces 3-part clarity: 1. What happened • 2. Why • 3. Next action'}
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="space-y-4">
              <p className="text-xs text-[#777F78]">
                Prioritized using RICE (Reach × Impact × Confidence / Effort) to fix the 54% arrival drop-off and 37.5% plug-in drop-off first.
              </p>
              <div className="space-y-3">
                {roadmapPhases.map((p) => (
                  <div key={p.phase} className="rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#252C29]">{p.phase}</h3>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#245C43]">
                        {p.rice}
                      </span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5">
                      {p.items.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-[#252C29]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#245C43]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'heart' && (
            <div className="space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#252C29]">
                    Google HEART Measurement Framework
                  </h3>
                  <span className="rounded-full bg-[#E5A13B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A5A08]">
                    Proposed Targets Only (Not Fabricated Results)
                  </span>
                </div>

                <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E8E1]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F5EF] text-[11px] font-semibold text-[#252C29] uppercase">
                      <tr>
                        <th className="px-4 py-3">Dimension</th>
                        <th className="px-4 py-3">Signal</th>
                        <th className="px-4 py-3">Known Baseline</th>
                        <th className="px-4 py-3">Proposed Target</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E8E1]">
                      {heartRows.map((row) => (
                        <tr key={row.metric} className="bg-white">
                          <td className="px-4 py-3 font-semibold text-[#252C29]">{row.metric}</td>
                          <td className="px-4 py-3 text-[#252C29]">{row.signal}</td>
                          <td className="px-4 py-3 text-[#777F78]">{row.baseline}</td>
                          <td className="px-4 py-3 font-semibold text-[#245C43]">{row.target}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-3.5 text-xs text-[#252C29]">
                  <strong>Supporting AI Operational Metrics:</strong> Prediction Calibration (target: ±15% error on 15-min arrival availability) and Heat-Adjusted ETA Mean Absolute Error (target: ≤ 5 min variance at 43–47°C ambient).
                </div>
              </div>

              {/* Three-Pillar UX Tool Stack */}
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#252C29]">
                  <Wrench className="h-4 w-4 text-[#245C43]" />
                  <span>Three-Pillar Lean UX Tool Stack</span>
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#E5E8E1] bg-white p-4">
                    <div className="text-xs font-semibold text-[#252C29]">1. Architecture</div>
                    <p className="mt-1 text-xs text-[#777F78]">
                      FigJam / Mermaid sitemaps & edge-case decision trees mapping every physical & network failure mode before UI work.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E5E8E1] bg-white p-4">
                    <div className="text-xs font-semibold text-[#252C29]">2. Prototyping</div>
                    <p className="mt-1 text-xs text-[#777F78]">
                      Figma design tokens + this live React/TypeScript bilingual prototype tested under simulated 44°C & basement offline states.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E5E8E1] bg-white p-4">
                    <div className="text-xs font-semibold text-[#252C29]">3. Validation</div>
                    <p className="mt-1 text-xs text-[#777F78]">
                      Moderated field usability tests with Jaipur cab drivers (Hindi) & commuters measuring task completion & comprehension.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
