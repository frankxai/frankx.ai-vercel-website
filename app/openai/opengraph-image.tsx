import { ImageResponse } from 'next/og'

export const alt = 'Frank Riemer, AI Architect and founder, Amsterdam'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const STEPS = ['Discover', 'Design', 'Test', 'Release', 'Adopt']

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0d0e11', color: '#f3ede1', padding: 76 }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 118, lineHeight: 1 }}>Frank Riemer</div>
          <div style={{ display: 'flex', fontSize: 38, marginTop: 26, color: '#dcbf8e' }}>AI Architect and founder, Amsterdam</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #5c574e', paddingTop: 26 }}>
          {STEPS.map(step => <div key={step} style={{ display: 'flex', fontSize: 30 }}>{step}</div>)}
        </div>
      </div>
    ),
    size,
  )
}
