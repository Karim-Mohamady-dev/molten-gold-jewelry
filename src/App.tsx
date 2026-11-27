import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  Check,
  Diamond,
  Drop,
  Flame,
  Hammer,
  Leaf,
  Minus,
  Plus,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Sparkle,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type ProductKind = 'solitaire' | 'band' | 'necklace' | 'earrings' | 'classic' | 'halo'

interface Product {
  id: string
  key: string
  price: number
  kind: ProductKind
  gem: string
}

const PRODUCTS: Product[] = [
  { id: 'p1', key: 'p1', price: 4800, kind: 'solitaire', gem: '#cfe8ff' },
  { id: 'p2', key: 'p2', price: 1850, kind: 'band', gem: '#cfe8ff' },
  { id: 'p3', key: 'p3', price: 2400, kind: 'necklace', gem: '#3b6fd4' },
  { id: 'p4', key: 'p4', price: 950, kind: 'earrings', gem: '#f5e6d3' },
  { id: 'p5', key: 'p5', price: 450, kind: 'classic', gem: '#d4af37' },
  { id: 'p6', key: 'p6', price: 3200, kind: 'halo', gem: '#1f9d6c' },
]

interface CartLine {
  id: string
  qty: number
}

const CART_KEY = 'molten-gold-jewelry-cart'
const STAGE_KEYS = ['melt', 'pour', 'mold', 'polish', 'forever'] as const

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

function money(n: number): string {
  return '$' + n.toLocaleString('en-US')
}

/** Small SVG jewelry illustration — CSS/SVG only, no photos. */
function JewelArt({ kind, gem }: { kind: ProductKind; gem: string }) {
  const gold = 'url(#goldGrad)'
  return (
    <svg viewBox="0 0 200 160" className="h-40 w-full" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d365" />
          <stop offset="45%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#a87f1f" />
        </linearGradient>
        <radialGradient id="gemGrad" cx="0.35" cy="0.35" r="0.9">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor={gem} />
          <stop offset="100%" stopColor={gem} />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="140" rx="62" ry="7" fill="#c9a227" opacity="0.12" />
      {kind === 'necklace' && (
        <g>
          <path d="M35 18 Q100 118 165 18" fill="none" stroke={gold} strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="86" r="13" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="2" />
          <circle cx="72" cy="62" r="5" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="1.5" />
          <circle cx="128" cy="62" r="5" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="1.5" />
          <circle cx="52" cy="38" r="4" fill={gold} />
          <circle cx="148" cy="38" r="4" fill={gold} />
        </g>
      )}
      {kind === 'earrings' && (
        <g>
          <g>
            <path d="M72 22 q-10 22 0 30" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="72" cy="82" r="12" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="2" />
            <circle cx="72" cy="58" r="4" fill={gold} />
          </g>
          <g>
            <path d="M128 22 q10 22 0 30" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="128" cy="82" r="12" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="2" />
            <circle cx="128" cy="58" r="4" fill={gold} />
          </g>
        </g>
      )}
      {(kind === 'solitaire' || kind === 'halo' || kind === 'band' || kind === 'classic') && (
        <g>
          <circle cx="100" cy="96" r="44" fill="none" stroke={gold} strokeWidth={kind === 'band' || kind === 'classic' ? 12 : 9} />
          {kind === 'band' &&
            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => {
              const r = (a * Math.PI) / 180
              return <circle key={a} cx={100 + 44 * Math.cos(r)} cy={96 + 44 * Math.sin(r)} r="3.2" fill="#ffffff" />
            })}
          {kind === 'solitaire' && (
            <g>
              <path d="M88 52 L100 20 L112 52 Z" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="1.5" />
              <path d="M88 52 L100 66 L112 52" fill="none" stroke={gold} strokeWidth="3" />
            </g>
          )}
          {kind === 'halo' && (
            <g>
              <circle cx="100" cy="44" r="13" fill="url(#gemGrad)" stroke="#d4af37" strokeWidth="2" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
                const r = (a * Math.PI) / 180
                return <circle key={a} cx={100 + 19 * Math.cos(r)} cy={44 + 19 * Math.sin(r)} r="2.6" fill="#ffffff" />
              })}
            </g>
          )}
          {kind === 'classic' && <circle cx="100" cy="52" r="4" fill="#fff8dc" opacity="0.9" />}
        </g>
      )}
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY)
      return raw ? (JSON.parse(raw) as CartLine[]) : []
    } catch {
      return []
    }
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [addedId, setAddedId] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [reducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const pourRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('molten-gold-jewelry-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // storage unavailable
    }
  }, [cart])

  // Scroll-driven pour: progress is computed from real scroll position
  // inside the tall pour section, never from a timer.
  useEffect(() => {
    if (reducedMotion) {
      setProgress(1)
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const el = pourRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      const p = total > 0 ? clamp01(-rect.top / total) : 1
      setProgress(p)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reducedMotion])

  const stageIndex =
    progress < 0.2 ? 0 : progress < 0.4 ? 1 : progress < 0.6 ? 2 : progress < 0.8 ? 3 : 4
  const stageKey = STAGE_KEYS[stageIndex]
  const pourAmount = clamp01((progress - 0.2) / 0.2)
  const moldFill = clamp01((progress - 0.4) / 0.2)
  const polishAmount = clamp01((progress - 0.6) / 0.2)
  const ringReveal = clamp01((progress - 0.55) / 0.3)
  const sparkle = clamp01((progress - 0.85) / 0.15)
  const meltGlow = clamp01(progress / 0.2)

  const cartCount = cart.reduce((s, l) => s + l.qty, 0)
  const subtotal = cart.reduce((s, l) => {
    const p = PRODUCTS.find((x) => x.id === l.id)
    return s + (p ? p.price * l.qty : 0)
  }, 0)

  function addToCart(id: string) {
    setCart((c) => {
      const found = c.find((l) => l.id === id)
      return found ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...c, { id, qty: 1 }]
    })
    setAddedId(id)
    window.setTimeout(() => setAddedId((cur) => (cur === id ? null : cur)), 1500)
  }

  function setQty(id: string, qty: number) {
    setCart((c) =>
      qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l)),
    )
  }

  function replayPour() {
    pourRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    if (reducedMotion) setProgress(1)
  }

  const craftSteps = [
    { icon: Leaf, key: 's1' },
    { icon: Flame, key: 's2' },
    { icon: Hammer, key: 's3' },
    { icon: ShieldCheck, key: 's4' },
  ]

  return (
    <div className="min-h-screen bg-[#fdfbf6] text-stone-800">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e8dcc0] bg-[#fdfbf6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <a href="#top" className="flex flex-col leading-none">
            <span className="font-display text-2xl font-bold tracking-[0.22em] text-[#8a6d1b]">
              {t('header.brand')}
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-stone-500">
              {t('header.tagline')}
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#collection" className="hover:text-[#8a6d1b]">
              {t('header.navCollection')}
            </a>
            <a href="#craft" className="hover:text-[#8a6d1b]">
              {t('header.navCraft')}
            </a>
            <a href="#story" className="hover:text-[#8a6d1b]">
              {t('header.navStory')}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-full border border-[#d4af37]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 text-xs font-bold ${lang === 'en' ? 'bg-[#c9a227] text-white' : 'text-stone-600'}`}
              >
                {t('header.langEn')}
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`px-3 py-1 text-xs font-bold ${lang === 'ar' ? 'bg-[#c9a227] text-white' : 'text-stone-600'}`}
              >
                {t('header.langAr')}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setOrderPlaced(false)
                setCartOpen(true)
              }}
              className="relative flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
              aria-label={t('header.cart')}
            >
              <ShoppingBag size={18} weight="bold" />
              <span className="hidden sm:inline">{t('header.cart')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -end-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c9a227] px-1 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center md:pt-24">
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#a87f1f]">
          {t('hero.eyebrow')}
        </p>
        <h1 className="mx-auto mt-4 max-w-3xl font-display text-5xl font-bold leading-tight text-stone-900 md:text-7xl">
          {t('hero.title')}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-stone-600">{t('hero.subtitle')}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#pour"
            className="flex items-center gap-2 rounded-full bg-[#c9a227] px-6 py-3 font-bold text-white shadow-lg shadow-[#c9a227]/30"
          >
            <Flame size={18} weight="fill" />
            {t('hero.ctaPour')}
          </a>
          <a
            href="#collection"
            className="rounded-full border-2 border-stone-900 px-6 py-3 font-bold text-stone-900"
          >
            {t('hero.ctaCollection')}
          </a>
        </div>
        <p className="mt-5 text-sm text-stone-500">{t('hero.note')}</p>
        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4">
          {[
            { v: t('hero.stat1Value'), l: t('hero.stat1Label') },
            { v: t('hero.stat2Value'), l: t('hero.stat2Label') },
            { v: t('hero.stat3Value'), l: t('hero.stat3Label') },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border border-[#e8dcc0] bg-white p-4">
              <div className="font-display text-2xl font-bold text-[#8a6d1b]">{s.v}</div>
              <div className="mt-1 text-xs font-semibold text-stone-500">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <ArrowDown size={22} className="animate-bounce text-[#a87f1f]" />
        </div>
      </section>

      {/* Scroll-driven molten gold pour */}
      <section id="pour" ref={pourRef} className="relative h-[340vh]">
        <div className="sticky top-0 flex h-screen flex-col overflow-hidden bg-gradient-to-b from-[#fffaf0] via-[#fdf3d8] to-[#fdfbf6]">
          <div className="mx-auto w-full max-w-4xl px-4 pt-20 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#a87f1f]">
              {t('pour.eyebrow')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-stone-900 md:text-4xl">
              {t('pour.title')}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600">{t('pour.subtitle')}</p>
          </div>

          {/* Stage display */}
          <div className="mx-auto mt-6 w-full max-w-4xl flex-1 px-4">
            <div className="grid items-center gap-6 md:grid-cols-[1fr_280px]">
              {/* Visual scene — all geometry driven by `progress` */}
              <div className="relative mx-auto h-[300px] w-full max-w-md md:h-[360px]">
                <svg viewBox="0 0 300 360" className="h-full w-full" role="img">
                  <defs>
                    <linearGradient id="molten" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fff3b0" />
                      <stop offset="50%" stopColor="#f6c453" />
                      <stop offset="100%" stopColor="#d48806" />
                    </linearGradient>
                    <linearGradient id="goldBar" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f6d365" />
                      <stop offset="50%" stopColor="#d4af37" />
                      <stop offset="100%" stopColor="#a87f1f" />
                    </linearGradient>
                    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
                      <stop offset="0%" stopColor="#f6c453" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#f6c453" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Crucible glow (melt stage) */}
                  <circle cx="150" cy="52" r={40 + meltGlow * 46} fill="url(#glow)" opacity={0.35 + meltGlow * 0.55} />
                  {/* Crucible */}
                  <path d="M105 28 L195 28 L182 78 L118 78 Z" fill="#4b3f2a" stroke="#2f2718" strokeWidth="2" />
                  <ellipse cx="150" cy="28" rx="45" ry="9" fill="url(#molten)" opacity={0.35 + meltGlow * 0.65} />
                  <path d="M195 28 L232 44" stroke="#4b3f2a" strokeWidth="7" strokeLinecap="round" />

                  {/* Molten stream — height = pourAmount * distance to mould */}
                  {pourAmount > 0 && (
                    <g>
                      <rect
                        x="146"
                        y="78"
                        width="8"
                        height={pourAmount * 96}
                        rx="4"
                        fill="url(#molten)"
                      />
                      <circle cx="150" cy={78 + pourAmount * 96} r="6" fill="#f6c453" />
                    </g>
                  )}

                  {/* Mould */}
                  <rect x="92" y="174" width="116" height="86" rx="10" fill="#e9e2d2" stroke="#b8ad93" strokeWidth="2" />
                  <rect
                    x="98"
                    y={254 - moldFill * 68}
                    width="104"
                    height={moldFill * 68}
                    fill="url(#molten)"
                    opacity={0.95}
                  />
                  <text x="150" y="222" textAnchor="middle" fontSize="11" fill="#8a7a55" fontWeight="700">
                    {moldFill > 0.02 ? `${Math.round(moldFill * 100)}%` : ''}
                  </text>

                  {/* Finished ring — fades/scales in as the mould fills */}
                  <g
                    opacity={ringReveal}
                    transform={`translate(150 ${286 + (1 - ringReveal) * 24}) scale(${0.7 + ringReveal * 0.3}) translate(-150 -286)`}
                  >
                    <circle cx="150" cy="300" r="34" fill="none" stroke="url(#goldBar)" strokeWidth="8" />
                    {/* Polish shine sweep */}
                    <rect
                      x={110 + polishAmount * 90}
                      y="258"
                      width="14"
                      height="86"
                      fill="#ffffff"
                      opacity={polishAmount > 0 && polishAmount < 1 ? 0.75 : 0}
                      transform="skewX(-18)"
                    />
                    <path d="M140 266 L150 238 L160 266 Z" fill="#cfe8ff" stroke="#d4af37" strokeWidth="1.5" />
                    {sparkle > 0 && (
                      <g opacity={sparkle}>
                        <path d="M150 222 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill="#fff7cc" />
                        <path d="M188 252 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff7cc" />
                        <path d="M112 252 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff7cc" />
                      </g>
                    )}
                  </g>
                </svg>
              </div>

              {/* Stage text */}
              <div className="text-start">
                <div className="flex items-center gap-2">
                  {stageIndex === 0 && <Flame size={26} className="text-[#d48806]" weight="fill" />}
                  {stageIndex === 1 && <Drop size={26} className="text-[#d48806]" weight="fill" />}
                  {stageIndex === 2 && <Diamond size={26} className="text-[#a87f1f]" />}
                  {stageIndex === 3 && <Sparkle size={26} className="text-[#a87f1f]" weight="fill" />}
                  {stageIndex === 4 && <Sparkle size={26} className="text-[#c9a227]" weight="fill" />}
                  <span className="font-display text-3xl font-bold text-stone-900">
                    {t(`pour.stages.${stageKey}.label`)}
                  </span>
                </div>
                <p className="mt-3 text-stone-600">{t(`pour.stages.${stageKey}.desc`)}</p>
                {stageIndex === 4 && (
                  <div className="mt-5 rounded-2xl border border-[#e8dcc0] bg-white p-4">
                    <p className="font-display text-lg font-bold text-stone-900">
                      {t('pour.finalTitle')}
                    </p>
                    <p className="mt-1 text-sm text-stone-500">{t('pour.finalDesc')}</p>
                    <p className="mt-2 font-bold text-[#8a6d1b]">{t('pour.finalPrice')}</p>
                    <button
                      type="button"
                      onClick={() => addToCart('p1')}
                      className="mt-3 flex items-center gap-2 rounded-full bg-[#c9a227] px-5 py-2 text-sm font-bold text-white"
                    >
                      <ShoppingBag size={16} weight="bold" />
                      {t('pour.addToCart')}
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={replayPour}
                  className="mt-5 flex items-center gap-2 rounded-full border border-[#d4af37] px-4 py-2 text-sm font-bold text-[#8a6d1b]"
                >
                  <Repeat size={16} weight="bold" />
                  {t('pour.replay')}
                </button>
              </div>
            </div>
          </div>

          {/* Progress bar + stage dots */}
          <div className="mx-auto w-full max-w-4xl px-4 pb-8">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-stone-500">
              <span>{t('pour.progressLabel')}</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eadfc2]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f6c453] to-[#c9a227]"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="mt-3 flex justify-between gap-1">
              {STAGE_KEYS.map((k, i) => (
                <span
                  key={k}
                  className={`flex-1 rounded-full px-1 py-1 text-center text-[11px] font-bold ${
                    i === stageIndex
                      ? 'bg-[#c9a227] text-white'
                      : i < stageIndex
                        ? 'bg-[#f3e5bd] text-[#8a6d1b]'
                        : 'bg-stone-100 text-stone-400'
                  }`}
                >
                  {t(`pour.stages.${k}.label`)}
                </span>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-stone-400">{t('pour.hint')}</p>
          </div>
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-center text-xs font-bold uppercase tracking-[0.35em] text-[#a87f1f]">
          {t('collection.eyebrow')}
        </p>
        <h2 className="mt-2 text-center font-display text-3xl font-bold text-stone-900 md:text-4xl">
          {t('collection.title')}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-stone-600">
          {t('collection.subtitle')}
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <article
              key={p.id}
              className="overflow-hidden rounded-3xl border border-[#e8dcc0] bg-white shadow-sm"
            >
              <div className="bg-gradient-to-b from-[#fffaf0] to-[#fdf3d8] px-4 pt-4">
                <JewelArt kind={p.kind} gem={p.gem} />
              </div>
              <div className="p-5">
                <span className="rounded-full bg-[#f3e5bd] px-2 py-0.5 text-[11px] font-bold text-[#8a6d1b]">
                  {t('collection.demoBadge')}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold text-stone-900">
                  {t(`products.${p.key}.name`)}
                </h3>
                <p className="mt-1 text-sm text-stone-600">{t(`products.${p.key}.desc`)}</p>
                <p className="mt-2 text-xs font-semibold text-stone-500">
                  {t(`products.${p.key}.detail`)}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-display text-xl font-bold text-[#8a6d1b]">
                    {money(p.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(p.id)}
                    className="flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-bold text-white"
                  >
                    {addedId === p.id ? <Check size={16} weight="bold" /> : <ShoppingBag size={16} weight="bold" />}
                    {addedId === p.id ? t('collection.added') : t('collection.addToCart')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Craftsmanship */}
      <section id="craft" className="border-y border-[#e8dcc0] bg-[#fffaf0] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-center text-xs font-bold uppercase tracking-[0.35em] text-[#a87f1f]">
            {t('craft.eyebrow')}
          </p>
          <h2 className="mt-2 text-center font-display text-3xl font-bold text-stone-900 md:text-4xl">
            {t('craft.title')}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-stone-600">{t('craft.subtitle')}</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {craftSteps.map(({ icon: Icon, key }) => (
              <div key={key} className="rounded-3xl border border-[#e8dcc0] bg-white p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f3e5bd] text-[#8a6d1b]">
                  <Icon size={28} weight="duotone" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-stone-900">
                  {t(`craft.steps.${key}.title`)}
                </h3>
                <p className="mt-2 text-sm text-stone-600">{t(`craft.steps.${key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section id="story" className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#a87f1f]">
          {t('story.eyebrow')}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-900 md:text-4xl">
          {t('story.title')}
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-stone-600">{t('story.body1')}</p>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">{t('story.body2')}</p>
        <blockquote className="mx-auto mt-8 max-w-xl border-s-4 border-[#c9a227] ps-5 text-start">
          <p className="font-display text-2xl italic text-stone-900">{t('story.quote')}</p>
          <cite className="mt-2 block text-sm font-semibold not-italic text-stone-500">
            {t('story.quoteBy')}
          </cite>
        </blockquote>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e8dcc0] bg-stone-900 py-10 text-stone-300">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col justify-between gap-6 md:flex-row">
            <div>
              <p className="font-display text-2xl font-bold tracking-[0.22em] text-[#d4af37]">
                {t('header.brand')}
              </p>
              <p className="mt-2 max-w-sm text-sm">{t('footer.brandDesc')}</p>
            </div>
            <nav className="flex gap-6 text-sm font-semibold">
              <a href="#collection" className="hover:text-white">
                {t('footer.collection')}
              </a>
              <a href="#craft" className="hover:text-white">
                {t('footer.craft')}
              </a>
              <a href="#story" className="hover:text-white">
                {t('footer.story')}
              </a>
            </nav>
          </div>
          <p className="mt-8 rounded-xl bg-stone-800 px-4 py-3 text-center text-sm font-semibold text-[#f6d365]">
            {t('footer.demoNote')}
          </p>
          <p className="mt-4 text-center text-xs text-stone-500">{t('footer.copyright')}</p>
        </div>
      </footer>

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label={t('cart.close')}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="font-display text-xl font-bold text-stone-900">
                {t('cart.title')}
                {cartCount > 0 ? ` (${cartCount} ${t('cart.items')})` : ''}
              </h2>
              <button type="button" onClick={() => setCartOpen(false)} aria-label={t('cart.close')}>
                <X size={22} />
              </button>
            </div>
            {orderPlaced ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Check size={32} weight="bold" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-stone-900">
                  {t('cart.orderTitle')}
                </h3>
                <p className="mt-2 text-stone-600">{t('cart.orderDesc')}</p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-6 rounded-full bg-stone-900 px-6 py-3 font-bold text-white"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <ShoppingBag size={48} className="text-stone-300" />
                <p className="mt-4 font-bold text-stone-900">{t('cart.empty')}</p>
                <p className="mt-1 text-sm text-stone-500">{t('cart.emptyHint')}</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4">
                  {cart.map((line) => {
                    const p = PRODUCTS.find((x) => x.id === line.id)
                    if (!p) return null
                    return (
                      <div key={line.id} className="mb-4 flex gap-3 rounded-2xl border border-[#e8dcc0] p-3">
                        <div className="w-20 shrink-0 rounded-xl bg-[#fdf3d8]">
                          <JewelArt kind={p.kind} gem={p.gem} />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-stone-900">{t(`products.${p.key}.name`)}</p>
                          <p className="text-sm text-stone-500">{money(p.price)}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setQty(line.id, line.qty - 1)}
                              aria-label={t('cart.decrease')}
                              className="flex h-7 w-7 items-center justify-center rounded-full border"
                            >
                              <Minus size={14} weight="bold" />
                            </button>
                            <span className="w-6 text-center font-bold">{line.qty}</span>
                            <button
                              type="button"
                              onClick={() => setQty(line.id, line.qty + 1)}
                              aria-label={t('cart.increase')}
                              className="flex h-7 w-7 items-center justify-center rounded-full border"
                            >
                              <Plus size={14} weight="bold" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setQty(line.id, 0)}
                              className="ms-auto text-xs font-bold text-red-600"
                            >
                              {t('cart.remove')}
                            </button>
                          </div>
                        </div>
                        <p className="font-bold text-stone-900">{money(p.price * line.qty)}</p>
                      </div>
                    )
                  })}
                </div>
                <div className="border-t p-4">
                  <div className="flex justify-between font-bold text-stone-900">
                    <span>{t('cart.subtotal')}</span>
                    <span>{money(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">{t('cart.demoNote')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderPlaced(true)
                      setCart([])
                    }}
                    className="mt-4 w-full rounded-full bg-[#c9a227] py-3 font-bold text-white"
                  >
                    {t('cart.checkout')}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
