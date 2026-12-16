import { useLayoutEffect, useRef, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
} from '../src/components/DropdownMenu';

const paths = {
  reply: 'M9 5 3 11l6 6M3 11h10q8 0 8 9',
  forward: 'm15 5 6 6-6 6m6-6H11q-8 0-8 9',
  star: 'm12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
};
function icon(name: keyof typeof paths) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d={paths[name]} />
    </svg>
  );
}
type Props = {
  sender: string;
  starred: boolean;
  unread: boolean;
  star: () => void;
  read: () => void;
  compose: (type: string) => void;
  trash: () => void;
};

function pinMenuToInbox(host: HTMLElement, anchor: HTMLElement) {
  const menu = host.querySelector<HTMLElement>('[role="menu"]');
  const inbox = host.closest('ol');
  if (!menu || !inbox) return;
  const bounds = inbox.getBoundingClientRect();
  const rect = anchor.getBoundingClientRect();
  const width = menu.getBoundingClientRect().width;
  let pinEnd = true;
  if (width > 0 && bounds.right > bounds.left) {
    const fitsEnd = rect.right - bounds.left >= width;
    const fitsStart = bounds.right - rect.left >= width;
    if (!fitsEnd && fitsStart) pinEnd = false;
    else if (!fitsEnd)
      pinEnd = rect.left - bounds.left >= bounds.right - rect.right;
  }
  if (pinEnd) {
    menu.style.left = 'auto';
    menu.style.right = '0';
  } else {
    menu.style.left = '0';
    menu.style.removeProperty('right');
  }
}

function InboxMenuPin({
  open,
  host,
  anchor,
}: {
  open: boolean;
  host: { current: HTMLDivElement | null };
  anchor: { current: HTMLButtonElement | null };
}) {
  useLayoutEffect(() => {
    if (!open || !host.current || !anchor.current) return;
    pinMenuToInbox(host.current, anchor.current);
  }, [open, host, anchor]);
  return null;
}

export function ReaderActions({
  sender,
  starred,
  unread,
  star,
  read,
  compose,
  trash,
}: Props) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const node = host.current!;
    const anchor = trigger.current!;
    const menu = node.querySelector<HTMLElement>('[role="menu"]')!;
    const inbox = node.closest('ol')!;
    const bounds = inbox.getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const above = rect.top - bounds.top - 10,
      below = bounds.bottom - rect.bottom - 10;
    const flip = below < menu.scrollHeight && above > below;
    menu.style.top = flip ? 'auto' : 'calc(100% + 4px)';
    menu.style.bottom = flip ? 'calc(100% + 4px)' : 'auto';
    menu.style.maxHeight = Math.max(0, flip ? above : below) + 'px';
    pinMenuToInbox(node, anchor);
    const dismiss = () => setOpen(false);
    window.addEventListener('resize', dismiss);
    inbox.addEventListener('scroll', dismiss);
    return () => {
      window.removeEventListener('resize', dismiss);
      inbox.removeEventListener('scroll', dismiss);
    };
  }, [open]);
  return (
    <div
      className="rowActions"
      ref={host}
      onBlur={(e) => {
        if (
          e.relatedTarget &&
          !e.currentTarget.contains(e.relatedTarget as Node)
        )
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }
        if (!open && e.key === 'ArrowDown') {
          e.preventDefault();
          setOpen(true);
        }
      }}
    >
      <DropdownMenu
        align="end"
        open={open}
        onOpenChange={(next) => {
          if (!next && host.current?.contains(document.activeElement))
            trigger.current?.focus({ preventScroll: true });
          setOpen(next);
        }}
        trigger={
          <button
            className="more"
            ref={trigger}
            aria-label={'More actions for ' + sender}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              {[4, 10, 16].map((x) => (
                <circle key={x} cx={x} cy="10" r="1.55" />
              ))}
            </svg>
          </button>
        }
      >
        <DropdownMenuItem
          icon={icon('reply')}
          onSelect={() => compose('Reply')}
        >
          Reply
        </DropdownMenuItem>
        <DropdownMenuItem
          icon={icon('forward')}
          onSelect={() => compose('Forward')}
        >
          Forward
        </DropdownMenuItem>
        <DropdownMenuDivider />
        <DropdownMenuItem icon={icon('star')} onSelect={star}>
          {starred ? 'Remove star' : 'Star'}
        </DropdownMenuItem>
        <DropdownMenuItem icon={icon('mail')} onSelect={read}>
          {unread ? 'Mark as read' : 'Mark as unread'}
        </DropdownMenuItem>
        <DropdownMenuDivider />
        <DropdownMenuItem
          icon={icon('trash')}
          onSelect={trash}
          variant="danger"
        >
          Move to trash
        </DropdownMenuItem>
      </DropdownMenu>
      <InboxMenuPin open={open} host={host} anchor={trigger} />
    </div>
  );
}
