import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

const signs = [
  ['♈', 'Aries', 'Mar 21 – Apr 19', 'Fire', 'Cardinal', 'Notice what you are eager to begin. What would a small, brave first step look like?'],
  ['♉', 'Taurus', 'Apr 20 – May 20', 'Earth', 'Fixed', 'Make time for something that grounds you. What feels worth tending slowly?'],
  ['♊', 'Gemini', 'May 21 – Jun 20', 'Air', 'Mutable', 'Follow one of your questions a little further. What changes when you listen before answering?'],
  ['♋', 'Cancer', 'Jun 21 – Jul 22', 'Water', 'Cardinal', 'Think about where you feel most at home. What would help you carry that feeling into your day?'],
  ['♌', 'Leo', 'Jul 23 – Aug 22', 'Fire', 'Fixed', 'Make something just for the joy of it. What would you try if nobody needed to see the result?'],
  ['♍', 'Virgo', 'Aug 23 – Sep 22', 'Earth', 'Mutable', 'Choose one small routine to simplify. Where would “good enough” give you more room to breathe?'],
  ['♎', 'Libra', 'Sep 23 – Oct 22', 'Air', 'Cardinal', 'Consider a choice you have been weighing. What do you want before you factor in everyone else?'],
  ['♏', 'Scorpio', 'Oct 23 – Nov 21', 'Water', 'Fixed', 'Name one feeling you have been avoiding. What becomes clearer when you give it your attention?'],
  ['♐', 'Sagittarius', 'Nov 22 – Dec 21', 'Fire', 'Mutable', 'Change up a familiar route or routine. What might you notice from a different vantage point?'],
  ['♑', 'Capricorn', 'Dec 22 – Jan 19', 'Earth', 'Cardinal', 'Look back on a goal you have made progress toward. How could you make the next step sustainable?'],
  ['♒', 'Aquarius', 'Jan 20 – Feb 18', 'Air', 'Fixed', 'Share an unusual idea with someone you trust. What could you learn by trying it together?'],
  ['♓', 'Pisces', 'Feb 19 – Mar 20', 'Water', 'Mutable', 'Leave a little unstructured time today. What shows up when you are not asking yourself to be productive?'],
]

const posts = [
  {
    id: 'moon', category: 'Moon Phases', time: '5 min read', title: 'The art of living by the moon', summary: 'A gentle guide to the lunar cycle, and what each phase can teach us about beginning again.',
    paragraphs: [
      'The moon takes about 29½ days to travel from one new moon to the next. The changing shape we see is the result of sunlight hitting the moon as it orbits Earth. In astrology, those changes also offer a simple rhythm for reflection.',
      'At the new moon, sit with an idea before turning it into a plan. As the moon waxes, try one small action and see how it feels. The full moon is a useful reminder to look back at what has changed, while the waning moon invites you to ask what is no longer worth carrying.',
      'You do not need to keep up with every phase. Try marking the next new moon on a calendar and jotting down one thing you want to pay attention to. Read it again a month later and see what surprises you.',
    ],
  },
  {
    id: 'chart', category: 'Astrology 101', time: '7 min read', title: 'Beyond your sun sign', summary: 'Get to know your sun, moon, and rising signs: the three placements that make a good starting point.',
    paragraphs: [
      'A birth chart is an astrological map of the sky for a particular time and place. There is a lot to look at, so start with three placements: the sun, the moon, and the ascendant, also called the rising sign.',
      'Astrologers often read the sun as a symbol of identity, the moon as a symbol of emotional needs, and the rising sign as a way of describing how you meet the world. The rising sign changes quickly, so an accurate birth time matters for finding it.',
      'Read about each placement on its own, then look at where the descriptions overlap or pull in opposite directions. Use what resonates as a journal prompt rather than treating the chart as a fixed description of who you are.',
    ],
  },
  {
    id: 'venus', category: 'Planetary Transits', time: '4 min read', title: 'What Venus can teach us about love', summary: 'A closer look at the planet of affection, beauty, and the things we choose to value.',
    paragraphs: [
      'In astrology, Venus is associated with what we enjoy, what we find beautiful, and how we express affection. That makes it an interesting lens for looking at friendships and everyday pleasures as well as romantic relationships.',
      'A transit simply describes where a planet is moving through the zodiac right now. Astrologers compare those positions with a birth chart to pick themes to reflect on, not to guarantee what will happen.',
      'For a Venus-inspired exercise, list three things that made you feel appreciated this week. Think about which of those gestures you would like to give more often, and which you might want to ask for directly.',
    ],
  },
]

const categories = ['All Posts', 'Moon Phases', 'Astrology 101', 'Planetary Transits']

function Spark({ size = 20 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M12 1c0 7.4 3.6 11 11 11-7.4 0-11 3.6-11 11 0-7.4-3.6-11-11-11 7.4 0 11-3.6 11-11Z" fill="currentColor" /></svg>
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={diagonal ? 'M6 18 18 6M7 6h11v11' : 'M3 12h17m-6-6 6 6-6 6'} /></svg>
}

function Star({ x, y, r = 7 }: { x: number; y: number; r?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${r / 10})`} d="M0-10Q1-1 10 0 1 1 0 10-1 1-10 0-1-1 0-10Z" fill="currentColor" />
}

function SkyPlate() {
  const stars = Array.from({ length: 146 }, (_, i) => [31 + (i * 157 + i * i * 17) % 500, 25 + (i * 193 + i * i * 11) % 363, i % 8 === 0 ? 1.15 : .62])
  return (
    <svg viewBox="0 0 560 414" role="img" aria-label="Vintage celestial engraving of a sun and crescent moon" className="block h-auto w-full text-[#e2d3a3]">
      <defs>
        <radialGradient id="sky"><stop stopColor="#3b4938" /><stop offset="1" stopColor="#1d2c23" /></radialGradient>
        <filter id="plate-grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="linear" slope=".26" /></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light" /></filter>
        <pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3 3 0" stroke="#27382a" strokeWidth=".4" opacity=".6" /></pattern>
        <path id="crescent" d="M326 133c33 17 54 50 51 87-5 53-47 87-95 86-37-1-64-17-82-41 25 15 56 17 82 5 50-22 70-78 49-125l-5-12Z" />
      </defs>
      <rect width="560" height="414" fill="url(#sky)" filter="url(#plate-grain)" />
      <g stroke="currentColor" fill="none">
        <rect x="11" y="11" width="538" height="392" strokeOpacity=".62" />
        <rect x="16" y="16" width="528" height="382" strokeOpacity=".4" strokeWidth=".6" />
        <path d="M16 43Q43 43 43 16m474 0q0 27 27 27m0 328q-27 0-27 27m-474 0q0-27-27-27" strokeOpacity=".7" />
        {[129, 145, 169].map((r, i) => <circle key={r} cx="280" cy="204" r={r} strokeWidth={i === 1 ? 1 : .65} strokeOpacity={i === 1 ? .55 : .32} strokeDasharray={i === 0 ? '1 4' : undefined} />)}
        <ellipse cx="280" cy="204" rx="224" ry="65" transform="rotate(-25 280 204)" strokeWidth=".65" strokeOpacity=".44" />
        <ellipse cx="280" cy="204" rx="220" ry="69" transform="rotate(23 280 204)" strokeWidth=".65" strokeOpacity=".36" />
        <path d="M280 36v336M75 204h410" strokeWidth=".55" strokeOpacity=".42" strokeDasharray="2 4" />
        {Array.from({ length: 72 }, (_, i) => <path key={i} d={`M280 59v${i % 6 === 0 ? 8 : 3.5}`} transform={`rotate(${i * 5} 280 204)`} strokeWidth=".65" strokeOpacity=".6" />)}
      </g>
      <g fill="currentColor" opacity=".69">{stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
      {[[85, 107, 11], [464, 98, 13], [455, 291, 9], [102, 305, 14], [280, 60, 10], [280, 349, 10], [434, 170, 6], [124, 235, 7], [184, 59, 5], [376, 344, 6]].map(([x, y, r]) => <Star key={x + y} x={x} y={y} r={r} />)}
      <g transform="translate(254 185)" stroke="currentColor">
        {Array.from({ length: 32 }, (_, i) => <path key={i} transform={`rotate(${i * 11.25})`} d={i % 2 === 0 ? 'M-4-63Q5-82 0-105 12-83 4-63Z' : 'M-2-64 0-90 2-64Z'} fill={i % 2 === 0 ? '#bb9e68' : '#e2d3a3'} strokeWidth=".65" />)}
        <circle r="65" fill="#ceb47b" strokeWidth="1.3" />
        <circle r="61" fill="url(#hatch)" stroke="#76684b" strokeWidth=".65" />
        <g stroke="#4e4c36" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-39-10q12-10 27-3m22 0q15-10 28 0M-35-3q11-8 22 1-12 5-22-1Zm47 1q12-9 23-2-10 7-23 2ZM-3-9Q-4 4-9 14q8 6 16 1m-24 13q15 8 31 0m-26 2q9 11 21 0M-20 41q17 9 34 2M-47 5q-4 24 16 41m71-42q4 24-16 43" />
          <circle cx="-23" cy="-2" r="2" fill="#4e4c36" /><circle cx="23" cy="-3" r="2" fill="#4e4c36" />
        </g>
      </g>
      <use href="#crescent" fill="#e4d6ac" stroke="#f3e6bc" strokeWidth="1.1" />
      <use href="#crescent" fill="url(#hatch)" />
      <g fill="none" stroke="#777052" strokeWidth="1" strokeLinecap="round">
        <path d="M344 156c25 43 29 94-15 128-32 24-75 23-105 0m119-92q8 7 14 4m-17 6q9 7 15 2m-17 2q0 10-8 17l9 3m-9 7q6 4 12 1m-15 6q8 4 12 0m-16 11q-13 18-39 26" />
      </g>
      <g fill="currentColor" fontSize="8" letterSpacing="3" fontFamily="serif" textAnchor="middle"><text x="280" y="31">SOL ET LUNA</text><text x="280" y="386">FIG. I  ·  THE CELESTIAL SPHERE</text></g>
    </svg>
  )
}

function ArticleArt({ id }: { id: string }) {
  const patternId = useId()
  const tones: Record<string, string[]> = { moon: ['#28382f', '#e1cd9e'], chart: ['#d6c39f', '#4e5239'], venus: ['#824f45', '#f2d5ae'] }
  const [bg, fg] = tones[id]
  return <svg aria-hidden="true" viewBox="0 0 360 192" className="block w-full" style={{ backgroundColor: bg, color: fg }}>
    <defs><pattern id={patternId} width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3 3 0" stroke={bg} strokeWidth=".7" /></pattern></defs>
    <g stroke="currentColor" fill="none">
      <rect x="10" y="10" width="340" height="172" strokeOpacity=".55" strokeWidth=".7" />
      <path d="M21 96h318M180 16v160" strokeDasharray="2 4" strokeOpacity=".6" />
      {id === 'moon' && <><ellipse cx="180" cy="96" rx="137" ry="33" transform="rotate(-12 180 96)" strokeOpacity=".55" /><circle cx="180" cy="96" r="59" strokeDasharray="1 4" /><circle cx="180" cy="96" r="43" /><path d="M190 55a42 42 0 1 0 0 82 45 45 0 0 1 0-82Z" fill={fg} /><path d="M190 55a42 42 0 1 0 0 82 45 45 0 0 1 0-82Z" fill={`url(#${patternId})`} /></>}
      {id === 'chart' && <>{[40, 55, 71].map(r => <circle key={r} cx="180" cy="96" r={r} strokeWidth=".7" />)}{signs.map(([symbol], i) => <g key={symbol} transform={`rotate(${i * 30} 180 96)`}><path d="M180 25v16" strokeWidth=".7" /><text x="194" y="38" fill={fg} stroke="none" fontSize="13" textAnchor="middle">{symbol}</text></g>)}<path d="m180 57 33 58h-66Zm0 78-33-58h66Z" strokeWidth=".7" /><Star x={180} y={96} r={14} /></>}
      {id === 'venus' && <><ellipse cx="180" cy="90" rx="102" ry="38" transform="rotate(-24 180 90)" strokeOpacity=".75" /><ellipse cx="180" cy="90" rx="102" ry="38" transform="rotate(24 180 90)" strokeOpacity=".55" /><circle cx="180" cy="73" r="32" fill={bg} /><circle cx="180" cy="73" r="27" fill={`url(#${patternId})`} /><path d="M180 105v45m-22-19h44" strokeWidth="2" /></>}
    </g>
    {[ [47, 53, 7], [306, 55, 10], [65, 143, 10], [291, 142, 7], [110, 38, 4], [250, 155, 4] ].map(([x,y,r]) => <Star key={x} x={x} y={y} r={r} />)}
  </svg>
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-[.18em] text-[#505d43]"><Spark size={15} />{children}</p>
}

const nav = [['Home', '#home'], ['Zodiac', '#zodiac'], ['The Journal', '#journal'], ['About', '#about']]
const button = 'inline-flex min-h-11 items-center justify-center gap-3 rounded-[3px] px-5 text-sm font-semibold transition-colors'

export default function App() {
  const [category, setCategory] = useState('All Posts')
  const [selection, setSelection] = useState<{ type: 'post' | 'sign'; index: number } | null>(null)
  const [active, setActive] = useState(window.location.hash || '#home')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const handleHash = () => setActive(window.location.hash || '#home')
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])
  useEffect(() => {
    if (selection && !dialog.current?.open) dialog.current?.showModal()
  }, [selection])
  const sign = selection?.type === 'sign' ? signs[selection.index] : null
  const post = selection?.type === 'post' ? posts[selection.index] : null

  return (
    <div id="home" className="min-h-screen bg-paper text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-paper focus:p-4">Skip to content</a>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex min-h-[74px] max-w-[1312px] flex-wrap items-center justify-between gap-x-5 px-5 sm:px-8 lg:px-12">
          <a href="#home" className="flex min-h-11 items-center gap-2.5 font-display text-[29px] font-semibold tracking-[-.035em]"><Spark size={23} /> Sol &amp; Luna</a>
          <nav aria-label="Main navigation" className="order-last flex w-full flex-wrap items-center justify-between gap-x-4 sm:order-none sm:w-auto sm:justify-center sm:gap-x-7 lg:gap-x-9">
            {nav.map(([name, href]) => <a key={href} href={href} aria-current={active === href ? 'location' : undefined} className={`relative flex min-h-11 items-center text-sm hover:text-ink hover:underline hover:underline-offset-8 ${active === href ? 'font-semibold text-ink after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:bg-ink' : 'text-muted'}`}>{name}</a>)}
          </nav>
          <a href="#zodiac" className={`${button} border border-[#526048] hover:bg-[#e8ebdd] max-[390px]:px-2.5`}>Find your sign <Arrow diagonal /></a>
        </div>
      </header>
      <main id="main">
        <section aria-labelledby="hero-title" className="border-b border-[#cbd0bb] bg-[#e7eadc]">
          <div className="mx-auto grid max-w-[1312px] items-center gap-10 px-5 py-11 sm:px-8 md:grid-cols-[.95fr_1.05fr] md:gap-9 md:py-14 lg:px-12 lg:py-[62px]">
            <div className="max-w-[570px]">
              <Eyebrow>An astrology journal</Eyebrow>
              <h1 id="hero-title" className="mt-5 font-display text-[clamp(3.5rem,6.3vw,6.15rem)] leading-[.88] tracking-[-.055em]">As above,<br /><em className="font-normal text-[#4b5d43]">so below.</em></h1>
              <p className="mt-6 max-w-[385px] text-base leading-7 text-muted sm:text-[17px]">A quiet corner of the cosmos for the curious. Explore the zodiac, follow the moon, and see what the stars bring to mind.</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
                <a href="#journal" className={`${button} bg-ink text-[#fbf7e9] hover:bg-[#40523c]`}>Explore the journal <Arrow /></a>
                <a href="#zodiac" className={`${button} px-1 underline decoration-[#6b765d] underline-offset-[5px] hover:text-[#526048]`}>Meet the zodiac</a>
              </div>
            </div>
            <figure className="min-w-0">
              <div className="border border-[#a0a78c] bg-[#edf0e3] p-[7px] shadow-[0_8px_24px_#2435251f]"><SkyPlate /></div>
              <figcaption className="mt-3 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[.15em] text-[#505d43]"><span>Plate 01</span><span>The sun &amp; the moon</span></figcaption>
            </figure>
          </div>
        </section>
        <section id="zodiac" aria-labelledby="zodiac-title" className="border-b border-line">
          <div className="mx-auto max-w-[1312px] px-5 pt-9 pb-10 sm:px-8 lg:px-12">
            <div className="flex flex-col items-center text-center">
              <Eyebrow>The twelve signs</Eyebrow>
              <h2 id="zodiac-title" className="mt-1.5 font-display text-[44px] leading-none tracking-[-.04em] sm:text-[50px]">Find your zodiac sign</h2>
            </div>
            <div className="mt-7 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6 xl:grid-cols-12">
              {signs.map(([symbol, name], index) => <button key={name} onClick={() => setSelection({ type: 'sign', index })} aria-haspopup="dialog" className="group flex min-h-11 cursor-pointer flex-col items-center gap-2 rounded-sm px-1 py-1 text-sm font-medium">
                <span aria-hidden="true" className="grid size-[52px] place-items-center rounded-full border border-[#bfc5ad] bg-[#edf0e3] font-symbol text-[26px] leading-none text-[#42533d] transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-paper">{symbol + '\uFE0E'}</span>{name}
              </button>)}
            </div>
          </div>
        </section>
        <section id="journal" aria-labelledby="journal-title" className="mx-auto max-w-[1312px] px-5 pt-11 pb-16 sm:px-8 lg:px-12">
          <Eyebrow>Notes from the cosmos</Eyebrow>
          <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 id="journal-title" className="font-display text-[50px] leading-none tracking-[-.04em] sm:text-[62px]">The Journal</h2>
            <div role="group" aria-label="Filter articles" className="flex flex-wrap gap-2">
              {categories.map(item => <button key={item} onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${category === item ? 'border-ink bg-ink text-paper' : 'border-line text-muted hover:bg-[#e7eadc]'}`}>{item}</button>)}
            </div>
          </div>
          <div className="grid gap-x-6 gap-y-8 md:grid-cols-3">
            {posts.map((item, index) => (category === 'All Posts' || item.category === category) && <article key={item.id} className="flex min-w-0 flex-col border border-line bg-[#faf7ec]">
              <ArticleArt id={item.id} />
              <div className="flex grow flex-col px-5 pt-5 pb-3">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted"><span className="font-semibold">{item.category}</span><span aria-hidden="true">·</span>{item.time}</p>
                <h3 className="mt-2 font-display text-[34px] leading-[1.04] tracking-[-.025em]">{item.title}</h3>
                <p className="mt-3 mb-2 text-sm leading-6 text-muted">{item.summary}</p>
                <button onClick={() => setSelection({ type: 'post', index })} aria-label={`Read article: ${item.title}`} aria-haspopup="dialog" className="mt-auto inline-flex min-h-11 cursor-pointer items-center gap-2 self-start text-sm font-semibold hover:underline hover:underline-offset-4">Read article <Arrow /></button>
              </div>
            </article>)}
          </div>
        </section>
        <section id="about" aria-labelledby="about-title" className="border-y border-line bg-[#e7eadc]">
          <div className="mx-auto flex max-w-[850px] flex-col items-center px-5 py-12 text-center sm:px-8 sm:py-16">
            <Eyebrow>About Sol &amp; Luna</Eyebrow>
            <h2 id="about-title" className="mt-2 font-display text-[48px] leading-none tracking-[-.04em] sm:text-[58px]">There’s room for wonder.</h2>
            <p className="mt-4 max-w-[560px] leading-7 text-muted">Sol &amp; Luna is an independent astrology journal for the curious. We look to the sky for prompts, not predictions, and write about ways to bring that curiosity back down to earth.</p>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-[1312px] flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8 lg:px-12">
        <a href="#home" className="flex min-h-11 items-center gap-2 font-display text-2xl font-semibold"><Spark size={18} /> Sol &amp; Luna</a>
        <p className="text-sm text-muted">An astrology journal · {new Date().getFullYear()}</p>
      </footer>
      <dialog ref={dialog} onClose={() => setSelection(null)} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }} aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[85dvh] w-[min(calc(100%-2rem),40rem)] overflow-y-auto border border-[#a8af95] bg-paper p-0 text-ink shadow-2xl backdrop:bg-[#172519]/65">
        <div className="relative px-6 pt-8 pb-8 sm:px-10">
          <button autoFocus onClick={() => dialog.current?.close()} aria-label="Close details" className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full text-2xl hover:bg-[#e7eadc]">×</button>
          {sign && <><Eyebrow>The zodiac</Eyebrow><h2 id="dialog-title" className="mt-4 font-display text-6xl leading-none"><span aria-hidden="true" className="mr-3 font-symbol text-4xl">{sign[0]}</span>{sign[1]}</h2><p className="mt-4 text-base font-medium text-muted">{sign[2]} · {sign[3]} · {sign[4]}</p><h3 className="mt-6 font-display text-3xl">A moment to reflect</h3><p className="mt-2 leading-7 text-muted">{sign[5]}</p></>}
          {post && <><Eyebrow>{post.category} · {post.time}</Eyebrow><h2 id="dialog-title" className="mt-4 font-display text-[clamp(2.5rem,6vw,3.5rem)] leading-none tracking-[-.04em]">{post.title}</h2><div className="mt-5"><ArticleArt id={post.id} /></div><div className="mt-5 space-y-4 leading-7 text-muted">{post.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></>}
        </div>
      </dialog>
    </div>
  )
}
