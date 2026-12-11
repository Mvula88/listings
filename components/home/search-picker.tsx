'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

export interface PickerOption {
  value: string
  label: string
}

/**
 * One segment of the header search ("Type", "Max price"): shows the label and
 * the chosen value, and opens a styled menu instead of the browser's own list.
 * Works with the mouse and the keyboard (arrows, Enter, Escape).
 */
export function SearchPicker({
  label,
  value,
  options,
  onChange,
  className,
  menuWidth = 'w-[220px]',
}: {
  label: string
  value: string
  options: PickerOption[]
  onChange: (value: string) => void
  className?: string
  menuWidth?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value))
  const current = options.find((o) => o.value === value)?.label ?? options[0]?.label

  // Close when clicking outside
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const openMenu = () => {
    setActive(selectedIndex)
    setOpen(true)
  }

  const choose = (i: number) => {
    onChange(options[i].value)
    setOpen(false)
    button.current?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(options.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(active)
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={root} className={cn('relative h-full min-w-0', className)}>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          'flex h-full w-full min-w-0 flex-col justify-center rounded-full px-5 text-left transition-colors hover:bg-[#f4f4f4] focus-visible:bg-[#f4f4f4] focus-visible:outline-none',
          open && 'bg-white shadow-[0_4px_16px_rgba(0,0,0,.12)] hover:bg-white'
        )}
      >
        <span className="text-[12px] font-semibold text-charcoal">{label}</span>
        <span className="flex items-center justify-between gap-2">
          <span className={cn('truncate text-[14px]', value ? 'text-charcoal' : 'text-graphite')}>{current}</span>
          <ChevronDown
            aria-hidden
            className={cn('h-3.5 w-3.5 shrink-0 text-graphite transition-transform', open && 'rotate-180')}
          />
        </span>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          aria-activedescendant={`${listId}-${active}`}
          className={cn(
            'absolute left-0 top-[calc(100%+10px)] z-50 rounded-[16px] border border-hairline bg-white p-2 shadow-[0_8px_28px_rgba(0,0,0,.14)]',
            menuWidth
          )}
        >
          {options.map((o, i) => {
            const selected = o.value === value
            return (
              <li
                key={o.value || 'any'}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-[14px] text-charcoal',
                  i === active && 'bg-[#f4f4f4]',
                  selected && 'font-semibold'
                )}
              >
                {o.label}
                {selected && <Check aria-hidden className="h-4 w-4 shrink-0 text-brand-600" strokeWidth={2.5} />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
