import { ArrowDown, ArrowRight, ArrowUpRight, Compass, Layers3, Search } from 'lucide-react'

export default function Landing() {
  return <main className="landing-page">
    <header className="landing-nav">
      <a className="landing-brand" href="/" aria-label="Candor home"><span className="landing-brand-mark">c</span><span>Candor</span></a>
      <nav aria-label="Main navigation">
        <a href="#why-candor">Why Candor</a>
        <a href="#how-it-works">How it works</a>
      </nav>
      <a className="landing-nav-cta" href="/app">Workspaces <ArrowRight size={15} aria-hidden="true" /></a>
    </header>

    <section className="landing-hero">
      <div className="landing-hero-copy">
        <div className="landing-kicker"><span /> A workspace for the way you think</div>
        <h1>Your thoughts<br />don’t move in<br /><em>straight lines.</em></h1>
        <p>Put ideas where they make sense to you. Candor gives your notes room to spread, connect, and grow into their own canvases.</p>
        <div className="landing-actions">
          <a className="landing-primary" href="/app">Explore your workspaces <ArrowRight size={16} /></a>
          <a className="landing-text-link" href="#why-candor">Why we made Candor <ArrowDown size={14} /></a>
        </div>
        <div className="landing-note"><span className="landing-note-dot" /> A personal project, shaped around a simple idea</div>
      </div>

      <div className="landing-art" aria-label="Illustration of notes arranged on a freeform canvas">
        <div className="art-orbit art-orbit-one" />
        <div className="art-orbit art-orbit-two" />
        <svg className="art-lines" viewBox="0 0 600 490" aria-hidden="true">
          <path d="M180 180 C225 180 230 135 280 135" />
          <path d="M335 165 C392 185 400 240 435 248" />
          <path d="M260 250 C220 300 220 340 187 356" />
          <path d="M350 300 C390 340 392 375 420 390" />
          <circle cx="180" cy="180" r="4" /><circle cx="280" cy="135" r="4" />
          <circle cx="435" cy="248" r="4" /><circle cx="187" cy="356" r="4" />
        </svg>
        <article className="art-card art-card-main">
          <span className="art-label">A thought to follow</span>
          <h2>What if ideas<br />had more room?</h2>
          <span className="art-scribble">start anywhere ↗</span>
        </article>
        <article className="art-card art-card-child">
          <div className="art-child-top"><span className="art-mini-dot" /><span>Field notes</span><ArrowUpRight size={13} /></div>
          <div className="art-child-lines"><i /><i /><i /></div>
          <div className="art-child-foot">A canvas inside a canvas</div>
        </article>
        <article className="art-card art-card-note"><span className="art-label">a connection</span><p>One thought<br />leads somewhere.</p></article>
        <article className="art-card art-card-index"><Search size={13} /><span>Find it again</span><span className="art-index-count">03</span></article>
        <div className="art-caption"><span>01 / YOUR SPACE</span><span>Arrange it your way</span></div>
      </div>
      <a className="landing-scroll" href="#why-candor" aria-label="Scroll to learn about Candor"><span>Scroll to explore</span><ArrowDown size={14} /></a>
    </section>

    <section className="landing-origin" id="why-candor">
      <div className="landing-section-label"><span>WHY CANDOR</span><span>01 — 03</span></div>
      <div className="landing-origin-grid">
        <h2>Pages never felt<br />like <em>my way</em> of thinking.</h2>
        <div className="landing-origin-copy">
          <p>I wanted to keep notes spatially. To place one idea beside another, sketch the connections, and organize things in a way that felt natural to me.</p>
          <p>Page-first tools and existing canvases each had their own trade-offs. So I started building a space around what I was missing: freeform canvases, with a way to find my thoughts again.</p>
          <a href="/app" className="landing-inline-link">Step inside Candor <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </section>

    <section className="landing-principles" id="how-it-works">
      <div className="landing-section-label"><span>MADE FOR YOUR FLOW</span><span>02 — 03</span></div>
      <div className="landing-principles-heading"><h2>Room to think.<br /><em>Ways to return.</em></h2><p>A few simple building blocks for ideas that don’t fit in a list.</p></div>
      <div className="landing-feature-grid">
        <article className="landing-feature">
          <div className="feature-icon"><Compass size={18} /></div><span className="feature-number">01</span>
          <h3>Make space</h3><p>Place thoughts, images, and sketches across an open canvas. Start wherever the idea takes you.</p>
          <div className="feature-visual feature-visual-space"><span /><span /><span /><i /></div>
        </article>
        <article className="landing-feature">
          <div className="feature-icon"><Layers3 size={18} /></div><span className="feature-number">02</span>
          <h3>Go deeper</h3><p>Give a big idea its own canvas, then another. Keep each space connected to the thought that led there.</p>
          <div className="feature-visual feature-visual-depth"><span>Thought</span><b>↘</b><span>Research</span><b>↘</b><span>Notes</span></div>
        </article>
        <article className="landing-feature">
          <div className="feature-icon"><Search size={18} /></div><span className="feature-number">03</span>
          <h3>Find your way back</h3><p>Search across your workspace and jump back to the note you were looking for.</p>
          <div className="feature-visual feature-visual-search"><Search size={13} /><span>ideas worth keeping</span><ArrowUpRight size={13} /></div>
        </article>
      </div>
    </section>

    <section className="landing-final">
      <span className="landing-final-kicker">YOUR CANVAS IS WAITING</span>
      <h2>Begin with the<br /><em>thought you have.</em></h2>
      <a className="landing-primary" href="/app">Open Candor <ArrowRight size={16} /></a>
      <span className="landing-final-foot">A quiet place to think, made one idea at a time.</span>
    </section>

    <footer className="landing-footer"><a className="landing-brand" href="/" aria-label="Candor home"><span className="landing-brand-mark">c</span><span>Candor</span></a><span>Think freely. Find everything.</span><a href="/app">Workspaces <ArrowRight size={14} aria-hidden="true" /></a></footer>
  </main>
}
