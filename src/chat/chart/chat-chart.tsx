import { lazy, Suspense } from 'react';

import { useChatSettings } from '../chat-context';
import type { ChatChartData } from '../types';

const ChartFigure = lazy(async () => await import('./chart-figure'));

/**
 * A chart an answer draws from numbers it was given: bars for labels, or a line through time, the latest point in ink
 * and the rest quieter, with the value under the pointer named in Guadua's tip. recharts loads with the first chart,
 * never with the chat: a product that draws one installs `recharts` (an optional peer).
 *
 * @example
 * <ChatChart chart={{ kind: 'line', title: 'Presión sistólica', unit: 'mmHg', points }} />
 */
export function ChatChart({
  chart,
}: {
  /** What to draw. */
  chart: ChatChartData;
}) {
  const { labels } = useChatSettings();
  return (
    <Suspense fallback={<p className="text-muted text-[14px]">{labels.loadingChart}</p>}>
      <ChartFigure chart={chart} />
    </Suspense>
  );
}
