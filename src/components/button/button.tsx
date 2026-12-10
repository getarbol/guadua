import { Button as ButtonPart } from '@ui-sdk/react/button';
import { Children, isValidElement } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { useRefreshing } from '../../hooks/use-refreshing';
import { Icon } from '../icon/icon';

export type ButtonProps = Omit<ComponentProps<typeof ButtonPart>, 'children'> & {
  children?: ReactNode;
  /** The action it starts is running: the button stops answering, says so to a screen reader and spins. */
  loading?: boolean;
  /**
   * What turns while it runs: the spinner, or a product's own mark (an animated logo) that grows in beside the
   * words instead. The mark is drawn by the product; Guadua only makes room for it.
   */
  loader?: 'spinner' | ReactElement;
  /** What a screen reader hears while it runs. */
  workingLabel?: string;
};

/**
 * A button on ui-sdk. Its look is a recipe (`button()` from `recipes`) passed as `className`, so one control has
 * every tone and size. While `loading` it keeps its size: the spinner takes the place of its first icon, or turns over
 * its words, which stay in place unseen.
 */
export function Button({
  loading = false,
  loader = 'spinner',
  workingLabel = 'Un momento…',
  disabled,
  focusableWhenDisabled,
  children,
  ...rest
}: ButtonProps) {
  // The button stops answering at once; its spinner waits 150 ms, so a quick answer never flashes it.
  const spinning = useRefreshing(loading && loader === 'spinner');
  return (
    <ButtonPart
      pendingAnnouncement={workingLabel}
      {...rest}
      disabled={disabled === true || loading}
      focusableWhenDisabled={focusableWhenDisabled === true || loading}
      aria-busy={loading || undefined}
    >
      {loader !== 'spinner' && <MarkLoader working={loading}>{loader}</MarkLoader>}
      {spinning ? <Spinning>{children}</Spinning> : children}
    </ButtonPart>
  );
}

/** A product's mark, which opens room for itself beside the words while the action runs. */
function MarkLoader({ working, children }: { working: boolean; children: ReactElement }) {
  const shown = useRefreshing(working);
  return (
    <span
      className="motion-safe:ease-brand -me-2 inline-grid grid-cols-[0fr] data-shown:me-0 data-shown:grid-cols-[1fr] motion-safe:transition-[grid-template-columns,margin-inline-end] motion-safe:duration-250"
      data-shown={shown || undefined}
      aria-hidden="true"
    >
      <span className="motion-safe:animate-button-mark inline-flex min-w-0 overflow-hidden">
        {shown && children}
      </span>
    </span>
  );
}

/**
 * The spinner never moves the button. A button that starts with an icon shows the spinner in the icon's place, at its
 * size, and keeps its words. One without keeps its words in place, unseen, and the spinner turns over them: the
 * button stays exactly as wide and as tall as it was.
 */
function Spinning({ children }: { children: ReactNode }) {
  const [first, ...after] = Children.toArray(children);
  if (isIcon(first)) {
    const size = first.props.size ? `${first.props.size}px` : 'calc(1em + 2px)';
    return (
      <>
        <span className="ui-spinner" style={{ width: size, height: size }} aria-hidden="true" />
        {after}
      </>
    );
  }
  return (
    <>
      {/* `contents` keeps the words where they were laid out; unseen, they still hold the button's size. */}
      <span className="invisible contents">{children}</span>
      <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
        <span className="ui-spinner" />
      </span>
    </>
  );
}

function isIcon(node: ReactNode): node is ReactElement<ComponentProps<typeof Icon>> {
  return isValidElement(node) && node.type === Icon;
}
