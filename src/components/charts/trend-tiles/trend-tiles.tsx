import type { ReactNode } from 'react';

import { TipGroupBubble, useTipGroup } from '../../tip/tip';

/** One period of a tile's small bars. */
export interface TrendTilePeriod {
  key: string;
  /** Null when the period is withheld or unknown: a dash stands in its place. */
  value: number | null;
  /** The period in words, for the tip and a screen reader. */
  description: string;
}

/** One small multiple: a subject, its change over the periods, and a bar per period. */
export interface TrendTile {
  key: string;
  title: string;
  /** Quieter, after the title: its codes. */
  detail?: string;
  /** The change, written large: «+12 %», «×2,1», «−4 %». Never coloured: the sign says the direction. */
  change: string;
  /** The periods it spans: «T1 25 → T4 25». */
  span: string;
  periods: readonly TrendTilePeriod[];
  /** Under the bars: «1.250 personas · 8 %». */
  footnote?: ReactNode;
}

function Tile({ tile }: { tile: TrendTile }) {
  const tip = useTipGroup();
  const peak = Math.max(0, ...tile.periods.map((period) => period.value ?? 0)) * 1.1 || 1;
  const latest = tile.periods.at(-1);
  return (
    <article className="border-hairline rounded-xl border px-3 pt-3 pb-2.5">
      <h3 className="text-ink min-h-[2.5em] text-[14px] leading-tight font-medium">
        {tile.title}{' '}
        {tile.detail ? <span className="text-muted text-[12px] font-normal">{tile.detail}</span> : null}
      </h3>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-ink text-[22px] leading-tight">{tile.change}</span>
        <span className="text-muted text-[12px]">{tile.span}</span>
      </p>
      <div className="border-line-2 flex h-14 items-end border-b" role="group" aria-label={tile.title}>
        {tile.periods.map((period) => {
          const open = (event: { currentTarget: HTMLElement }) => {
            void tip.open({ payload: period.description, anchor: event.currentTarget });
          };
          return (
            <span
              key={period.key}
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- each bar is a stop, so a keyboard reaches its words as a pointer does
              tabIndex={0}
              role="img"
              aria-label={period.description}
              className="focus-visible:outline-ink flex h-full min-w-0 flex-1 items-end justify-center outline-none focus-visible:outline-2"
              onFocus={open}
              onPointerEnter={open}
              onBlur={() => {
                tip.close();
              }}
              onPointerLeave={() => {
                tip.close();
              }}
            >
              {period.value === null ? (
                <span className="text-muted text-[12px]">—</span>
              ) : (
                <i
                  className={`w-[62%] max-w-[18px] rounded-t-[4px] ${period === latest ? 'bg-chart-primary' : 'bg-chart-primary-quiet'}`}
                  style={{ height: `${(period.value / peak) * 50}px` }}
                />
              )}
            </span>
          );
        })}
      </div>
      {tile.footnote ? <p className="text-muted mt-1 text-[12px] leading-[1.4]">{tile.footnote}</p> : null}
      <TipGroupBubble group={tip} side="top" sideOffset={4} />
    </article>
  );
}

/**
 * Small multiples of one measure over the same periods: a tile per subject (a diagnosis, a site), its change written
 * large, and a bar per period with the latest in the series' colour and the rest quiet. Two tiles abreast on a narrow
 * column, three or four on a wide one. Each bar is a stop for the keyboard with its words. Born in Ambar's PGP board.
 *
 * @example
 * <TrendTiles label="Diagnósticos por trimestre" tiles={conditions} />
 */
export function TrendTiles({ tiles, label }: { tiles: readonly TrendTile[]; label: string }) {
  return (
    <div className="@container" role="group" aria-label={label}>
      <div className="grid grid-cols-2 gap-2.5 @[600px]:grid-cols-3 @[900px]:grid-cols-4">
        {tiles.map((tile) => (
          <Tile key={tile.key} tile={tile} />
        ))}
      </div>
    </div>
  );
}
