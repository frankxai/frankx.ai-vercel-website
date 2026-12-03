import edition from '@/data/studio-instrument-edition.json'

export type StudioPlate = keyof typeof edition

type Props = {
  plate: StudioPlate
  sizes: string
  className?: string
  priority?: boolean
}

export function StudioPicture({ plate, sizes, className, priority = false }: Props) {
  const image = edition[plate]
  return (
    <picture>
      {(['compact', 'wide'] as const).flatMap(layout =>
        (['avif', 'webp'] as const).map(format => {
          const files = image.derivatives.filter(file => file.layout === layout && file.format === format)
          if (!files.length) return null
          return (
            <source
              key={layout + format}
              media={layout === 'compact' ? '(max-width: 680px)' : undefined}
              type={`image/${format}`}
              sizes={sizes}
              width={files[0].width}
              height={files[0].height}
              srcSet={files.map(file => `${file.src} ${file.width}w`).join(', ')}
            />
          )
        })
      )}
      {/* The owning master also serves clients without a supported picture source. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.master} width={image.width} height={image.height} alt={image.alt}
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
        decoding="async" className={className} />
    </picture>
  )
}
