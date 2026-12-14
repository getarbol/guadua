/** How a tip looks, wherever it is placed: also by a chart that places its own. */
export const tooltipLook =
  'on-shell bg-block m-0 overflow-visible rounded-[10px] border-0 px-3 py-[7px] text-[14px] leading-[1.35] font-medium whitespace-nowrap text-white antialiased shadow-[inset_0_1px_0_rgb(255_255_255/0.09),0_10px_28px_-8px_rgb(18_18_16/0.42),0_2px_6px_rgb(18_18_16/0.16)]';

export const tooltipBubble = `${tooltipLook} origin-(--transform-origin) duration-150 ease-brand data-ending-style:duration-100 data-ending-style:opacity-0 data-ending-style:scale-[0.96] data-starting-style:opacity-0 data-starting-style:scale-[0.94] data-instant:transition-none motion-reduce:transition-opacity`;

/** What qualifies a value inside a tip, such as its day: quieter than the value, so the eye lands on the number. */
export const tooltipAside = 'font-normal text-white/70';

export const tooltipEnter =
  'data-[side=bottom]:data-starting-style:-translate-y-1 data-[side=left]:data-starting-style:translate-x-1 data-[side=right]:data-starting-style:-translate-x-1 data-[side=top]:data-starting-style:translate-y-1';

export const tooltipSlide = 'transition-[opacity,scale,translate,left,top]';
export const tooltipGrow = 'transition-[opacity,scale,translate]';

export const tooltipArrow =
  'data-[side=bottom]:-top-[4px] data-[side=left]:-right-[4px] data-[side=right]:-left-[4px] data-[side=top]:-bottom-[4px]';

export const tooltipSentence = 'max-w-[300px] whitespace-normal! font-normal! leading-[1.45]!';
