import Image from 'next/image'

interface FusionLogoProps {
  size?: number
  className?: string
  showText?: boolean
  textSize?: 'sm' | 'base' | 'lg' | 'xl' | '2xl'
}

export function FusionLogo({ size = 32, className = '', showText = false, textSize = 'base' }: FusionLogoProps) {
  const textSizeClass = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
  }[textSize]

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <Image
        src="/logo-fusion-rh.png"
        alt="Fusion RH"
        width={size}
        height={size}
        className="shrink-0"
        priority
      />
      {showText && (
        <span className={`font-syne font-bold ${textSizeClass} tracking-tight leading-none`}>
          <span className="text-white">Fusion</span>
          <span className="text-cyan-400"> RH</span>
        </span>
      )}
    </div>
  )
}
