import { Pipette } from 'lucide-react'
import type { Brush, TextFont, TextStyle } from './model'

const inkColors = [
  ['Charcoal', '#34372e'], ['Rust', '#aa6044'], ['Sage', '#547768'],
  ['Blue', '#546b9b'], ['Ochre', '#a17a32'], ['Plum', '#815a7e'],
] as const

const paperColors = [
  ['Paper', '#f4f3ef'], ['White', '#ffffff'], ['Wheat', '#f4e6c9'],
  ['Sage', '#e5edde'], ['Mist', '#e6edf5'], ['Blush', '#f4e3e2'],
] as const

export const brushes = {
  fine: { label: 'Fine', size: 1.5 },
  pen: { label: 'Pen', size: 3 },
  marker: { label: 'Marker', size: 9 },
} satisfies Record<Brush, { label: string; size: number }>

export const fontFamilies = {
  sans: { label: 'DM Sans', css: '"DM Sans", system-ui, sans-serif' },
  serif: { label: 'Georgia', css: 'Georgia, serif' },
  mono: { label: 'Monospace', css: 'ui-monospace, Menlo, monospace' },
} satisfies Record<TextFont, { label: string; css: string }>

const fontSizes = [14, 18, 24, 32, 40]
const patterns = [['dots', 'Dotted'], ['plain', 'Plain'], ['grid', 'Grid']] as const

export function ColorChoices({ label, value, onChange, paper = false, custom = true }: {
  label: string; value: string; onChange: (value: string) => void; paper?: boolean; custom?: boolean
}) {
  return <div className="style-color-choices" role="group" aria-label={label}>
    {(paper ? paperColors : inkColors).map(([name, hex]) => (
      <button key={hex} type="button" title={name} aria-label={`${label}: ${name}`} aria-pressed={value.toLowerCase() === hex} onClick={() => onChange(hex)}>
        <span style={{ backgroundColor: hex }} />
      </button>
    ))}
    {custom && <label className="style-color-picker" title={`Custom ${label.toLowerCase()}`}>
      <Pipette size={15} aria-hidden="true" />
      <input type="color" aria-label={`Custom ${label.toLowerCase()}`} value={/^#[\da-f]{6}$/i.test(value) ? value : '#34372e'} onChange={(event) => onChange(event.target.value)} />
    </label>}
  </div>
}

export function DrawControls({ brush, color, onChange }: {
  brush: Brush; color: string; onChange: (style: { brush?: Brush; color?: string }) => void
}) {
  return <>
    <div className="style-segment" role="group" aria-label="Brush">
      {(Object.keys(brushes) as Brush[]).map((key) => <button key={key} type="button" aria-pressed={brush === key} onClick={() => onChange({ brush: key })}>
        <span className="brush-sample" style={{ height: brushes[key].size }} />{brushes[key].label}
      </button>)}
    </div>
    <ColorChoices label="Brush color" value={color} onChange={(value) => onChange({ color: value })} />
  </>
}

export function TextControls({ style, background, onChange }: {
  style: TextStyle; background?: string; onChange: (change: Partial<TextStyle> & { background?: string }) => void
}) {
  return <>
    <div className="style-typography">
      <select aria-label="Font" value={style.fontFamily} onChange={(event) => onChange({ fontFamily: event.target.value as TextFont })}>
        {(Object.keys(fontFamilies) as TextFont[]).map((key) => <option key={key} value={key}>{fontFamilies[key].label}</option>)}
      </select>
      <select aria-label="Text size" value={style.fontSize} onChange={(event) => onChange({ fontSize: Number(event.target.value) })}>
        {fontSizes.map((size) => <option key={size} value={size}>{size} px</option>)}
      </select>
    </div>
    <ColorChoices label="Text color" value={style.color} onChange={(color) => onChange({ color })} />
    {background !== undefined && <div className="style-fill">
      <span>Fill</span>
      <ColorChoices label="Text box fill" value={background} paper onChange={(value) => onChange({ background: value })} />
    </div>}
  </>
}

export function BackgroundControls({ background, pattern, onChange }: {
  background: string; pattern: string; onChange: (change: { background?: string; pattern?: string }) => void
}) {
  const selectedPattern = pattern === 'dots' || pattern === 'grid' ? pattern : 'plain'
  return <>
    <div className="style-segment" role="group" aria-label="Canvas pattern">
      {patterns.map(([key, label]) => <button key={key} type="button" aria-pressed={selectedPattern === key} onClick={() => onChange({ pattern: key })}>{label}</button>)}
    </div>
    <ColorChoices label="Canvas background" value={background} paper custom={false} onChange={(value) => onChange({ background: value })} />
  </>
}
