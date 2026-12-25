'use client';

import { track } from '@/lib/analytics';

/**
 * Phone link that records the click.
 *
 * A click is a click: it is not evidence that a call connected or that anyone
 * answered, and the event name says so.
 */
export default function PhoneLink({
  tel,
  children,
  className,
}: {
  tel: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={`tel:${tel}`}
      className={className}
      onClick={() => track('click_phone')}
    >
      {children}
    </a>
  );
}
