import { ImageResponse } from 'next/og'

export const alt = 'Frank Riemer: Applied AI architecture for large enterprises'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const FLOW = ['Phone line', 'Call service', 'GPT-Live', 'Line test', 'Specialist']

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#ffffff', color: '#0a0a0b', padding: 72 }}>
        <div style={{ display: 'flex', fontSize: 30 }}>Frank Riemer, Amsterdam</div>
        <div style={{ display: 'flex', fontSize: 84, lineHeight: 1.02, letterSpacing: -3, maxWidth: 1000 }}>AI architecture for large European enterprises</div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {FLOW.map((name, index) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center' }}>
              {index > 0 && <div style={{ width: 26, height: 2, background: '#0a0a0b' }} />}
              <div style={{ display: 'flex', border: '2px solid #0a0a0b', padding: '18px 20px', fontSize: 25, background: index === 2 ? '#0a0a0b' : '#ffffff', color: index === 2 ? '#ffffff' : '#0a0a0b' }}>{name}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
