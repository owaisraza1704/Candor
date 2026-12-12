import { ArrowDown, ArrowRight, ArrowUpRight, Focus, Layers3, LockKeyhole, MousePointer2, Search, StickyNote } from 'lucide-react'

const fieldNotesLake = new URL('./assets/field-notes-lake.webp', import.meta.url).href

const features = [
  { title: 'Think spatially', description: 'Put notes, sketches, and images wherever they make sense on an open canvas.', icon: Focus, tone: 'green' },
  { title: 'Follow a thread', description: 'Give a bigger idea its own canvas and jump back through its parents whenever you need.', icon: Layers3, tone: 'purple' },
  { title: 'Find it again', description: 'Search every workspace and jump straight to the canvas or note you had in mind.', icon: Search, tone: 'sand' },
] as const

export default function Landing() {
  return <div className="landing-page">
    <header className="landing-nav site-width">
      <a className="site-brand" href="/" aria-label="Candor home"><span className="site-brand-mark" aria-hidden="true">c</span>Candor</a>
      <nav aria-label="Main navigation">
        <a href="#how-it-works">How it works</a>
        <a href="#why-candor">Why Candor</a>
      </nav>
      <a className="landing-nav-cta" href="/app">Workspaces <ArrowUpRight size={16} aria-hidden="true" /></a>
    </header>

    <main>
      <section className="landing-hero site-width" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <h1 id="landing-title">Make room<br />{' '}for your <span>ideas.</span></h1>
          <p>A freeform workspace for notes, sketches, and everything in between. Put ideas where you can see how they connect.</p>
          <div className="landing-actions">
            <a className="landing-primary" href="/app">Open Workspaces <ArrowRight size={18} aria-hidden="true" /></a>
            <a className="landing-secondary" href="#how-it-works">Explore Candor <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
          <div className="landing-local"><LockKeyhole size={14} aria-hidden="true" /> Your work is saved in your browser.</div>
        </div>
        <figure className="landing-preview" aria-label="Example of a Candor canvas for a weekend field trip">
          <div className="landing-preview-top"><span><Layers3 size={16} aria-hidden="true" /> Weekend field notes</span><span>Example canvas</span></div>
          <div className="landing-preview-board">
            <div className="preview-connector" aria-hidden="true" />
            <div className="preview-sticky"><StickyNote size={17} aria-hidden="true" /><strong>Take the<br />{' '}scenic route.</strong><span>Look for a quiet spot by the lake.</span></div>
            <div className="preview-photo"><img src={fieldNotesLake} width="700" height="520" alt="An alpine lake ringed by pine forest and mountains" /><span>Lago di Braies</span></div>
            <div className="preview-folder"><span><Layers3 size={17} aria-hidden="true" /><strong>Trail ideas</strong></span><ArrowUpRight size={18} aria-hidden="true" /></div>
            <div className="preview-cursor" aria-hidden="true"><MousePointer2 size={25} fill="currentColor" strokeWidth={1.3} /></div>
          </div>
        </figure>
      </section>

      <section className="landing-features site-width" id="how-it-works" aria-labelledby="features-title">
        <div className="landing-section-heading"><h2 id="features-title">From first thought<br />{' '}to something bigger.</h2><p>Start anywhere on the canvas, give ideas room to grow, and come back to the right spot.</p></div>
        <div className="landing-feature-grid">
          {features.map(({ title, description, icon: Icon, tone }) => <article className={`landing-feature landing-feature-${tone}`} key={title}>
            <span className="landing-feature-icon"><Icon size={23} aria-hidden="true" /></span>
            <h3>{title}</h3><p>{description}</p>
          </article>)}
        </div>
      </section>

      <section className="landing-story site-width" id="why-candor" aria-labelledby="why-title">
        <div className="landing-story-panel">
          <h2 id="why-title">Why Candor?</h2>
          <div>
            <p>I wanted a place to lay my notes out the way I think. A space where one thought can sit beside another, open into a canvas of its own, and still be easy to find later.</p>
            <a href="/app">Open your workspace <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </main>

    <footer className="landing-footer site-width">
      <a className="site-brand" href="/" aria-label="Candor home"><span className="site-brand-mark" aria-hidden="true">c</span>Candor</a>
      <a href="https://unsplash.com/photos/a-lake-surrounded-by-mountains-and-trees-NwJ-bJk4VRE">Photo by Finge Holden</a>
    </footer>
  </div>
}
