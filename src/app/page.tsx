'use client';

import { useState } from 'react';
import {
  Lock,
  Clock,
  ShieldCheck,
  Brain,
  Trash2,
  ChevronDown,
  Settings,
  Plus,
  AlertTriangle,
  Tag,
  CalendarDays,
  Pencil,
} from 'lucide-react';

/* ─── types ─── */
interface Subscription {
  id: string;
  name: string;
  price: number;
}

/* ─── quick‑add presets ─── */
const PRESETS: { name: string; price: number }[] = [
  { name: 'Netflix', price: 10.99 },
  { name: 'Spotify Premium', price: 8.99 },
  { name: 'Disney+ Premium', price: 9.12 },
  { name: 'YouTube Music', price: 10.99 },
  { name: 'Ginásio', price: 30.0 },
];

/* ─── FAQ data ─── */
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Os meus dados financeiros ficam guardados em algum lado?',
    a: 'Não. O Pilim funciona 100% no teu navegador. Nenhum dado é enviado para servidores externos, guardado em bases de dados ou partilhado com terceiros. Quando fechas a página, tudo desaparece.',
  },
  {
    q: 'Como é calculado o valor por hora?',
    a: 'Dividimos o teu salário líquido mensal pelas horas mensais de trabalho. As horas mensais são calculadas multiplicando as horas semanais por 4,3333 (média de semanas por mês).',
  },
  {
    q: 'Posso usar para freelancers ou recibos verdes?',
    a: 'Sim! Basta inserires o valor líquido que efetivamente recebes por mês e as horas que trabalhas. O cálculo funciona independentemente do regime fiscal.',
  },
];

/* ─── helpers ─── */
function fmt(n: number, decimals = 2): string {
  return n.toLocaleString('pt-PT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function Home() {
  /* ── state ── */
  const [salary, setSalary] = useState<number>(0);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(40);

  const [tab, setTab] = useState<'compra' | 'subs'>('compra');

  // compra única
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState<number>(0);

  // subscrições
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubPrice, setNewSubPrice] = useState('');

  // faq
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  /* ── derived ── */
  const monthlyHours = hoursPerWeek * 4.3333;
  const hourlyRate = monthlyHours > 0 ? salary / monthlyHours : 0;
  const dailyHours = hoursPerWeek / 5;

  // compra única
  const purchaseHours = hourlyRate > 0 ? productPrice / hourlyRate : 0;
  const purchaseDays = dailyHours > 0 ? purchaseHours / dailyHours : 0;

  const wWeeks = hoursPerWeek > 0 ? Math.floor(purchaseHours / hoursPerWeek) : 0;
  const rem1 = hoursPerWeek > 0 ? purchaseHours % hoursPerWeek : 0;
  const wDays = dailyHours > 0 ? Math.floor(rem1 / dailyHours) : 0;
  const rem2 = dailyHours > 0 ? rem1 % dailyHours : 0;
  const wHours = Math.floor(rem2);
  const wMinutes = Math.round((rem2 - wHours) * 60);

  const timeParts: string[] = [];
  if (wWeeks > 0) timeParts.push(`${wWeeks} semana${wWeeks > 1 ? 's' : ''}`);
  if (wDays > 0) timeParts.push(`${wDays} dia${wDays !== 1 ? 's' : ''}`);
  if (wHours > 0) timeParts.push(`${wHours} hora${wHours !== 1 ? 's' : ''}`);
  if (wMinutes > 0 || timeParts.length === 0) timeParts.push(`${wMinutes} minuto${wMinutes !== 1 ? 's' : ''}`);

  const formatter = new Intl.ListFormat('pt-PT', { style: 'long', type: 'conjunction' });
  const formattedTime = formatter.format(timeParts);

  // subscrições
  const totalMonthly = subs.reduce((sum, s) => sum + s.price, 0);
  const totalYearly = totalMonthly * 12;
  const subsHours = hourlyRate > 0 ? totalMonthly / hourlyRate : 0;
  const subsDays = dailyHours > 0 ? subsHours / dailyHours : 0;

  const sWeeks = hoursPerWeek > 0 ? Math.floor(subsHours / hoursPerWeek) : 0;
  const sRem1 = hoursPerWeek > 0 ? subsHours % hoursPerWeek : 0;
  const sDays = dailyHours > 0 ? Math.floor(sRem1 / dailyHours) : 0;
  const sRem2 = dailyHours > 0 ? sRem1 % dailyHours : 0;
  const sHours = Math.floor(sRem2);
  const sMinutes = Math.round((sRem2 - sHours) * 60);

  const subsTimeParts: string[] = [];
  if (sWeeks > 0) subsTimeParts.push(`${sWeeks} semana${sWeeks > 1 ? 's' : ''}`);
  if (sDays > 0) subsTimeParts.push(`${sDays} dia${sDays !== 1 ? 's' : ''}`);
  if (sHours > 0) subsTimeParts.push(`${sHours} hora${sHours !== 1 ? 's' : ''}`);
  if (sMinutes > 0 || subsTimeParts.length === 0) subsTimeParts.push(`${sMinutes} minuto${sMinutes !== 1 ? 's' : ''}`);

  const formattedSubsTime = formatter.format(subsTimeParts);

  /* ── handlers ── */
  function addPreset(preset: { name: string; price: number }) {
    setNewSubName(preset.name);
    setNewSubPrice(preset.price.toString().replace('.', ','));
    document.getElementById('sub-custom-price')?.focus();
  }

  function addCustomSub() {
    const price = parseFloat(newSubPrice.replace(',', '.'));
    if (!newSubName.trim() || isNaN(price) || price <= 0) return;
    setSubs((prev) => [...prev, { id: uid(), name: newSubName.trim(), price }]);
    setNewSubName('');
    setNewSubPrice('');
  }

  function removeSub(id: string) {
    setSubs((prev) => prev.filter((s) => s.id !== id));
  }

  function editSub(sub: Subscription) {
    setNewSubName(sub.name);
    setNewSubPrice(sub.price.toString().replace('.', ','));
    removeSub(sub.id);
    document.getElementById('sub-custom-price')?.focus();
  }

  /* ═══════════════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════════════ */
  return (
    <main className="min-h-screen bg-[#070709] text-white pb-16 relative">
      <div className="max-w-2xl mx-auto px-4 pt-10 sm:px-6 sm:pt-12 space-y-6">
        {/* ═════════════════════════════════════════════════════════
           CARD — O TEU PONTO DE PARTIDA
           ═════════════════════════════════════════════════════════ */}
        <section className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 sm:p-6 space-y-5">
          {/* header */}
          <div className="flex items-center justify-between">
            <h1 className="text-sm sm:text-base font-extrabold tracking-wide uppercase">
              O teu ponto de partida
            </h1>
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <Lock size={13} />
              100% Privado
            </span>
          </div>

          {/* inputs row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Salário Líquido Mensal (€)
              </label>
              <input
                id="salary-input"
                type="number"
                min={0}
                value={salary || ''}
                onChange={(e) => setSalary(Number(e.target.value))}
                placeholder="0"
                className="w-full rounded-lg border border-zinc-700/60 bg-[#09090b] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Horas de trabalho por semana
              </label>
              <input
                id="hours-input"
                type="number"
                min={1}
                value={hoursPerWeek || ''}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                placeholder="40"
                className="w-full rounded-lg border border-zinc-700/60 bg-[#09090b] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
              />
            </div>
          </div>

          {/* hourly rate display */}
          <div className="rounded-lg bg-[#09090b] border border-zinc-800 px-4 py-3">
            <p className="text-sm text-zinc-300">
              O teu valor real por hora:{' '}
              <span className="font-bold text-white">
                {fmt(hourlyRate)} €/hora
              </span>
            </p>
          </div>

          {/* privacy note */}
          <p className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Lock size={12} className="text-amber-500/80" />
            Os teus dados não saem do teu telemóvel.
          </p>
        </section>

        {/* ═════════════════════════════════════════════════════════
           TAB SWITCHER
           ═════════════════════════════════════════════════════════ */}
        <div className="relative rounded-2xl border border-zinc-800 bg-[#111114] p-1.5 flex">
          {/* Animated Background Indicator */}
          <div
            className={`absolute top-1.5 bottom-1.5 w-[calc(50%-0.375rem)] rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20 transition-all duration-300 ease-out ${
              tab === 'compra' ? 'left-1.5' : 'left-[calc(50%+0.375rem)]'
            }`}
          />
          <button
            id="tab-compra"
            onClick={() => setTab('compra')}
            className={`relative flex-1 py-2.5 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors duration-300 ${
              tab === 'compra' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Tag size={16} />
            Compra Única
          </button>
          <button
            id="tab-subs"
            onClick={() => setTab('subs')}
            className={`relative flex-1 py-2.5 flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors duration-300 ${
              tab === 'subs' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <CalendarDays size={16} />
            Subscrições
          </button>
        </div>

        {/* ═════════════════════════════════════════════════════════
           TAB CONTENT — COMPRA ÚNICA
           ═════════════════════════════════════════════════════════ */}
        {tab === 'compra' && (
          <section className="space-y-4 animate-in fade-in duration-300">
            {/* inputs */}
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Nome do Produto
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Ex: PlayStation 5"
                    className="w-full rounded-lg border border-zinc-700/60 bg-[#09090b] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Preço (€)
                  </label>
                  <input
                    id="product-price"
                    type="number"
                    min={0}
                    value={productPrice || ''}
                    onChange={(e) => setProductPrice(Number(e.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-zinc-700/60 bg-[#09090b] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
                  />
                </div>
              </div>
            </div>

            {/* result */}
            {productPrice > 0 && hourlyRate > 0 && (
              <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 sm:p-6 animate-in slide-in-from-bottom-2 duration-300">
                <p className="text-sm sm:text-base leading-relaxed text-zinc-300">
                  Para comprares <span className="font-semibold text-indigo-400">{productName || 'este produto'}</span>, vais precisar de dedicar{' '}
                  <span className="font-bold text-orange-400">{formattedTime}</span> de esforço e trabalho real.
                </p>
                {purchaseHours > hoursPerWeek && (
                  <div className="flex items-center gap-2 mt-5 text-xs font-bold text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20">
                    <AlertTriangle size={16} className="shrink-0" />
                    <p className="uppercase tracking-wide">MAIS DE UMA SEMANA DE TRABALHO. PAUSA E REFLETE.</p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ═════════════════════════════════════════════════════════
           TAB CONTENT — SUBSCRIÇÕES
           ═════════════════════════════════════════════════════════ */}
        {tab === 'subs' && (
          <section className="space-y-4 animate-in fade-in duration-300">
            {/* quick‑add */}
            <div>
              <p className="text-xs font-semibold text-zinc-400 mb-2.5">
                Adicionar rapidamente
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => addPreset(p)}
                    className="flex items-center gap-1 rounded-full border border-zinc-700 bg-[#111114] px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-indigo-500/50 hover:text-white transition-colors"
                  >
                    <Plus size={12} />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* custom form */}
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 space-y-3">
              <p className="text-xs font-semibold text-zinc-300">
                Adicionar Subscrição Personalizada
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="sub-custom-name"
                  type="text"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="Nome (ex: iCloud+)"
                  className="flex-1 rounded-lg border border-zinc-700/60 bg-[#09090b] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
                />
                <input
                  id="sub-custom-price"
                  type="text"
                  inputMode="decimal"
                  value={newSubPrice}
                  onChange={(e) => setNewSubPrice(e.target.value)}
                  placeholder="€/mês"
                  className="w-full sm:w-28 rounded-lg border border-zinc-700/60 bg-[#09090b] px-4 py-2.5 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
                />
                <button
                  id="btn-add-sub"
                  onClick={addCustomSub}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors shadow-md shadow-indigo-500/20"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {/* active subs list */}
            {subs.length > 0 && (
              <div className="rounded-2xl border border-zinc-800 bg-[#111114] divide-y divide-zinc-800/80 overflow-hidden">
                {subs.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between px-5 py-3.5 group hover:bg-zinc-800/30 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {s.name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {fmt(s.price)} €/mês
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        aria-label={`Editar ${s.name}`}
                        onClick={() => editSub(s)}
                        className="text-zinc-600 hover:text-indigo-400 transition-colors p-1.5"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        aria-label={`Remover ${s.name}`}
                        onClick={() => removeSub(s.id)}
                        className="text-zinc-600 hover:text-red-400 transition-colors p-1.5"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* subscription result */}
            {subs.length > 0 && hourlyRate > 0 && (
              <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 sm:p-6 animate-in slide-in-from-bottom-2 duration-300">
                <p className="text-sm sm:text-base leading-relaxed text-zinc-300 mb-2">
                  Todos os meses, dedicas{' '}
                  <span className="font-bold text-orange-400">{formattedSubsTime}</span> de esforço e trabalho real apenas para pagar as tuas subscrições.
                </p>
                <p className="text-xs font-semibold text-zinc-500">
                  Custo total: {fmt(totalMonthly)} €/mês ({fmt(totalYearly)} €/ano)
                </p>
                {subsHours > hoursPerWeek && (
                  <div className="flex items-center gap-2 mt-5 text-xs font-bold text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20">
                    <AlertTriangle size={16} className="shrink-0" />
                    <p className="uppercase tracking-wide">MAIS DE UMA SEMANA DE TRABALHO. PAUSA E REFLETE.</p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ═════════════════════════════════════════════════════════
           PORQUÊ USAR O PILIM?
           ═════════════════════════════════════════════════════════ */}
        <section className="pt-8 space-y-6">
          <h2 className="text-center text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-zinc-100 via-white to-zinc-300 bg-clip-text text-transparent">
            Porquê usar esta calculadora?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* card 1 */}
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 space-y-3 hover:border-zinc-700 transition-colors">
              <Clock size={24} className="text-indigo-400" />
              <h3 className="text-sm font-bold text-white">
                Tempo, não dinheiro
              </h3>
              <p className="text-xs leading-relaxed text-zinc-400">
                Vê o custo verdadeiro de cada euro traduzido em horas da tua
                vida.
              </p>
            </div>

            {/* card 2 */}
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 space-y-3 hover:border-zinc-700 transition-colors">
              <ShieldCheck size={24} className="text-emerald-400" />
              <h3 className="text-sm font-bold text-white">
                Privacidade total
              </h3>
              <p className="text-xs leading-relaxed text-zinc-400">
                Zero base de dados. Tudo vive apenas no teu navegador.
              </p>
            </div>

            {/* card 3 */}
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 space-y-3 hover:border-zinc-700 transition-colors">
              <Brain size={24} className="text-purple-400" />
              <h3 className="text-sm font-bold text-white">
                Pausa comportamental
              </h3>
              <p className="text-xs leading-relaxed text-zinc-400">
                Cria fricção saudável antes de cada compra impulsiva.
              </p>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════
           PERGUNTAS FREQUENTES
           ═════════════════════════════════════════════════════════ */}
        <section className="pt-8 space-y-6">
          <h2 className="text-center text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-zinc-100 via-white to-zinc-300 bg-clip-text text-transparent">
            Perguntas Frequentes
          </h2>

          <div className="space-y-2">
            {FAQ.map((item, i) => (
              <div
                key={i}
                className="rounded-2xl border border-zinc-800 bg-[#111114] overflow-hidden transition-colors hover:border-zinc-700"
              >
                <button
                  id={`faq-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-zinc-200 pr-4">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-zinc-500 shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''
                      }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${openFaq === i ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                >
                  <p className="px-5 pb-4 text-xs leading-relaxed text-zinc-400">
                    {item.a}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════
           FOOTER
           ═════════════════════════════════════════════════════════ */}
        <footer className="pt-10 pb-4 text-center">
          <p className="text-xs text-zinc-600">
            O teu tempo é o teu recurso mais valioso.
          </p>
        </footer>
      </div>
    </main>
  );
}
