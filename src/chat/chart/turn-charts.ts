import type { ChatChartData, ChatTurn } from '../types';

/**
 * Every chart of an answer: the one it names alone, then the ones it names together.
 *
 * @example
 * turnCharts(message.turn).length // 0 for an answer of words alone
 */
export function turnCharts(turn: ChatTurn | undefined): readonly ChatChartData[] {
  if (!turn) {
    return [];
  }
  const several = turn.charts ?? [];
  return turn.chart ? [turn.chart, ...several] : several;
}
