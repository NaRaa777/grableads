import { useRef, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface OtpInputProps {
  length?: number
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  disabled?: boolean
  error?: boolean
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled,
  error,
}: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  const focusInput = useCallback((index: number) => {
    inputsRef.current[index]?.focus()
  }, [])

  useEffect(() => {
    if (value.length === length) {
      onComplete?.(value)
    }
  }, [value, length, onComplete])

  const handleChange = (index: number, char: string) => {
    if (!/^\d?$/.test(char)) return
    const chars = value.padEnd(length, ' ').split('')
    chars[index] = char
    const next = chars.join('').trimEnd()
    onChange(next.replace(/\s/g, ''))
    if (char && index < length - 1) focusInput(index + 1)
  }

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      focusInput(index - 1)
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted)
    focusInput(Math.min(pasted.length, length - 1))
  }

  return (
    <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          autoComplete="one-time-code"
          disabled={disabled}
          aria-label={`Chiffre ${i + 1}`}
          className={cn(
            'h-12 w-10 rounded-xl border bg-surface-elevated/80 text-center text-lg font-semibold text-text outline-none transition-[border-color,box-shadow] sm:h-14 sm:w-12',
            error ? 'border-red-500' : 'border-border focus:border-accent/40 focus:ring-2 focus:ring-accent/25',
          )}
          value={value[i] ?? ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  )
}
