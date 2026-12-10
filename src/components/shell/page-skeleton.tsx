import type { ReactNode } from 'react';

import { card } from '../recipes';
import { Skeleton } from '../skeleton/skeleton';
import { useShellSettings } from './shell-settings';

const FRAME = 'px-4 pb-14 lg:px-8 motion-safe:animate-[page-in_250ms_var(--ease-brand)_both]';

/** A page on its way: its outline, said to a screen reader in the shell's loading words unless `label` says otherwise. */
function Loading({
  label,
  className = FRAME,
  children,
}: {
  label: string | undefined;
  className?: string;
  children: ReactNode;
}) {
  const settings = useShellSettings();
  return (
    <div className={className} role="status" aria-busy="true" aria-label={label ?? settings.loading}>
      {children}
    </div>
  );
}

function Heading() {
  return (
    <header className="hidden items-center justify-between gap-6 pt-7 pb-4 lg:flex">
      <Skeleton width={230} height={44} />
      <Skeleton width={160} height={40} />
    </header>
  );
}

/**
 * The outline of a list page: its heading, its toolbar and eight rows of different lengths. A page names the outline
 * of its own layout, so nothing jumps when it arrives (docs/waiting.md).
 */
export function ListSkeleton({ label }: { label?: string }) {
  return (
    <Loading label={label}>
      <Heading />
      <div className="hidden h-[68px] items-center gap-3 lg:flex">
        <Skeleton width={360} height={40} />
        <Skeleton width={120} height={36} />
        <Skeleton width={120} height={36} />
      </div>
      <div className="mt-3 lg:mt-0">
        {Array.from({ length: 8 }, (_, row) => (
          <div key={row} className="border-hairline flex h-[58px] items-center gap-4 border-b px-3.5">
            <Skeleton width={32} height={32} circle />
            <div className="grid flex-1 gap-1.5">
              <Skeleton width={`${38 + ((row * 17) % 30)}%`} height={13} />
              <Skeleton width="22%" height={10} />
            </div>
            <span className="w-[14%] max-lg:hidden">
              <Skeleton height={12} />
            </span>
            <span className="w-[12%] max-lg:hidden">
              <Skeleton height={12} />
            </span>
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** The outline of a record's page: who it is, its tabs and four cards. */
export function DetailSkeleton({ label }: { label?: string }) {
  return (
    <Loading label={label}>
      <header className="flex items-center gap-4 pt-4 pb-5 lg:pt-7">
        <Skeleton width={56} height={56} circle />
        <div className="grid flex-1 gap-2.5">
          <Skeleton width="min(320px, 70%)" height={30} />
          <Skeleton width="min(420px, 90%)" height={12} />
        </div>
      </header>
      <div className="flex gap-2 pb-5">
        <Skeleton width={96} height={34} />
        <Skeleton width={96} height={34} />
        <Skeleton width={96} height={34} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className={`${card} grid gap-3`}>
            <Skeleton width="40%" height={20} />
            <Skeleton height={12} />
            <Skeleton width="85%" height={12} />
            <Skeleton width="62%" height={12} />
          </div>
        ))}
      </div>
    </Loading>
  );
}

/** The outline of a document being written: its bar, then a column with its head and its first sections. */
export function DocumentSkeleton({ label }: { label?: string }) {
  return (
    <Loading label={label} className="motion-safe:animate-[page-in_250ms_var(--ease-brand)_both]">
      <div className="flex h-[60px] items-center gap-2 px-4 lg:h-[68px] lg:px-8">
        <Skeleton width={110} height={20} />
        <span className="ml-auto flex items-center gap-2">
          <Skeleton width={96} height={36} />
          <Skeleton width={36} height={36} circle />
        </span>
      </div>
      <div className="mx-auto w-full max-w-[780px] px-5 sm:px-10">
        <header className="grid gap-3 pt-6 pb-6">
          <Skeleton width="min(360px, 70%)" height={30} />
          <div className="flex gap-6">
            <Skeleton width="34%" height={12} />
            <Skeleton width="22%" height={12} />
          </div>
        </header>
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="border-hairline grid gap-2.5 border-t py-6">
            <Skeleton width={`${22 + ((index * 13) % 18)}%`} height={14} />
            <Skeleton height={12} />
            <Skeleton width={`${70 + ((index * 11) % 25)}%`} height={12} />
          </div>
        ))}
      </div>
    </Loading>
  );
}
