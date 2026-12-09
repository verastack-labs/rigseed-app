import { useState } from 'react'
import { FileUp, Link2, Magnet, Plus, Wrench } from 'lucide-react'

import { cn } from '@/lib/utils'

const OPTIONS = [
  { key: 'create', label: 'Create torrent', Icon: Wrench },
  { key: 'url', label: 'From URL', Icon: Link2 },
  { key: 'magnet', label: 'Add magnet link', Icon: Magnet },
  { key: 'file', label: 'Add torrent file', Icon: FileUp },
] as const

export type AddSource = (typeof OPTIONS)[number]['key']

export interface AddFabProps {
  onSelect: (source: AddSource) => void
  /** True while the daemon is not answering. Adding is a write like any other. */
  offline?: boolean
  className?: string
}

/**
 * The add-torrent FAB.
 *
 * Options rise closest-first with a 30ms stagger, so the one nearest the thumb
 * arrives first rather than the list appearing as a block.
 *
 * The hover fill mixes the accent *into* the surface rather than using a
 * translucent tint. A translucent hover let the page show through the option
 * circles and read as broken, which the spec calls out specifically.
 */
export function AddFab({ onSelect, offline, className }: AddFabProps) {
  const [open, setOpen] = useState(false)

  /**
   * Whether the menu is actually showing.
   *
   * Not the same as `open`. The daemon can go away while the menu is up, and
   * a menu whose every option is a write that cannot land is worse than no
   * menu. Deriving it rather than closing on a change keeps the state honest:
   * the menu reopens on its own if the daemon comes back.
   */
  const showing = open && !offline

  return (
    <>
      {/* Same treatment the nav rail uses when it expands: a scrim over
          everything else, dismissed by clicking it or by Escape. The options
          are a menu, and a menu that leaves the page fully lit does not look
          like it is waiting for an answer. */}
      {/* Always mounted, faded rather than switched. A conditionally
          rendered element has no previous state to transition from, so the
          scrim appeared at full strength in one frame while the menu it
          belongs to animated in behind it. */}
      <div
        role="presentation"
        onClick={() => setOpen(false)}
        className={cn(
          'fixed inset-0 z-30 backdrop-blur-[3px] transition-opacity duration-base',
          showing ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        style={{ background: 'var(--scrim)' }}
      />

      <div
        onKeyDown={(e) => {
          if (e.key === 'Escape' && showing) setOpen(false)
        }}
        className={cn(
          'absolute right-[26px] bottom-[26px] z-40 flex flex-col items-end',
          className,
        )}
      >
        <div className="mb-3 flex flex-col items-end gap-2.5">
          {OPTIONS.map((option, i) => (
            <div
              key={option.key}
              className={cn(
                'flex items-center gap-2.5 transition-all duration-spring ease-spring',
                showing
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-3 opacity-0',
              )}
              style={{
                // Closest to the button first, so the stagger reads as rising.
                transitionDelay: showing ? `${(OPTIONS.length - 1 - i) * 30}ms` : `${i * 20}ms`,
              }}
            >
              <span className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-text">
                {option.label}
              </span>
              <button
                type="button"
                title={option.label}
                aria-label={option.label}
                tabIndex={showing ? 0 : -1}
                onClick={() => {
                  onSelect(option.key)
                  setOpen(false)
                }}
                className={cn(
                  'flex size-[42px] items-center justify-center border-line bg-surface text-text-dim',
                  'rounded-full border shadow-[var(--shadow-float)] backdrop-blur-[8px]',
                  'transition-[background-color,color,transform] duration-quick',
                  'hover:bg-accent-hover hover:text-accent-text motion-safe:hover:scale-[1.08]',
                )}
              >
                <option.Icon className="size-[17px]" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          title={offline ? 'The daemon is not answering' : 'Add torrent'}
          aria-label="Add torrent"
          aria-expanded={showing}
          disabled={offline}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            'flex size-[58px] items-center justify-center rounded-full bg-accent text-accent-on',
            'shadow-[var(--shadow-fab)] transition-[transform,box-shadow] duration-quick',
            'hover:shadow-[var(--shadow-fab-hover)]',
            'motion-safe:hover:scale-[1.09] motion-safe:active:scale-[0.96]',
            showing && 'motion-safe:scale-[1.04]',
          )}
        >
          <Plus
            className={cn(
              'size-6 transition-transform duration-spring ease-spring',
              // Closed is a plus, open is a cross. These were the wrong way
              // round: a 45 degree rotation turns a plus into a cross, so the
              // closed button offered to close something that was not open, and
              // 135 degrees is 45 plus a quarter turn, which put it back to a
              // plus once the menu was showing.
              showing ? 'rotate-45' : 'rotate-0',
            )}
            strokeWidth={2.4}
          />
        </button>
      </div>
    </>
  )
}
