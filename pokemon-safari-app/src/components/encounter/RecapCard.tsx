import { useEffect, useState } from 'react'
import { PixelButton } from '@/components/PixelButton'
import { EncounterCard } from '@/components/encounter/EncounterCard'
import { recapCopy, spellingCopy } from '@/data/educationConfig'
import type { PokemonDto } from '@/types/pokemon'

type RecapCardProps = {
  pokemon: PokemonDto
  /** The result heading this recap continues — "Gotcha!" or "It got away!". */
  heading: string
  equation: string
  explanation?: string | null
  onContinue: () => void
  imageUrl?: string | null
  photographer?: string | null
  pexelsUrl?: string | null
  shiny?: boolean
}

type ImageStatus = 'loading' | 'ready' | 'error'

export function RecapCard({
  pokemon,
  heading,
  equation,
  explanation,
  onContinue,
  imageUrl,
  photographer,
  pexelsUrl,
  shiny = false,
}: RecapCardProps) {
  const showImage = Boolean(imageUrl)
  const [imageStatus, setImageStatus] = useState<ImageStatus>(() =>
    showImage ? 'loading' : 'ready',
  )

  useEffect(() => {
    setImageStatus(showImage ? 'loading' : 'ready')
  }, [imageUrl, showImage])

  function handleImageLoad() {
    setImageStatus('ready')
  }

  function handleImageError() {
    setImageStatus('error')
  }

  const attribution =
    imageStatus === 'ready' && photographer
      ? spellingCopy.attribution.replace('{name}', photographer)
      : null

  const showImageBlock = showImage && imageStatus !== 'error'

  return (
    <EncounterCard pokemon={pokemon} shiny={shiny} variant="scene">
      <h2
        id="encounter-recap-heading"
        className="font-[family-name:var(--font-display)] text-[22px] font-bold leading-[1.2] text-text"
      >
        {heading}
      </h2>
      <div className="recap-stamp flex flex-col items-center gap-2">
        {showImageBlock ? (
          <img
            src={imageUrl!}
            alt="Recap spelling picture"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className="max-h-36 w-full max-w-xs object-cover"
          />
        ) : null}
        {imageStatus === 'loading' ? (
          <p className="font-[family-name:var(--font-body)] text-[14px] text-muted">
            {spellingCopy.loading}
          </p>
        ) : null}
        <p className="font-[family-name:var(--font-numeral)] text-[28px] font-normal leading-[1.2] tracking-[0.06em] text-text">
          {/* Math recaps keep a trailing period; spelling words stay punctuation-free. */}
          {showImage ? equation : `${equation}.`}
        </p>
        {explanation ? (
          <p className="font-[family-name:var(--font-body)] text-[16px] font-normal leading-[1.5] text-text">
            {explanation}
          </p>
        ) : null}
        <p className="font-[family-name:var(--font-body)] text-[16px] font-normal leading-[1.5] text-text">
          {recapCopy.closing}
        </p>
        {attribution ? (
          <p className="font-[family-name:var(--font-label)] text-[12px] text-muted">
            {pexelsUrl ? (
              <a href={pexelsUrl} target="_blank" rel="noopener noreferrer">
                {attribution}
              </a>
            ) : (
              attribution
            )}
          </p>
        ) : null}
      </div>
      <PixelButton variant="primary" className="w-full" onClick={onContinue}>
        Continue
      </PixelButton>
    </EncounterCard>
  )
}
