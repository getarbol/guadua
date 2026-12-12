import { Avatar as AvatarPart, AvatarFallback, AvatarImage } from '@ui-sdk/react/avatar';

import { initialsOf } from '../shell/account-menu';

const SIZES = {
  sm: 'size-7 text-[12px]',
  md: 'size-10 text-[14px]',
  lg: 'size-14 text-[18px]',
} as const;

const TONES = {
  paper: 'bg-paper-2 text-ink',
  ink: 'bg-ink text-white',
} as const;

/**
 * A person: their photo, or their initials in a round tile («Dra. Ana Gómez» is AG, see {@link initialsOf}). It is
 * decoration beside the person's written name, so a screen reader skips it. The initials show while a photo loads and
 * stay when it fails.
 *
 * @example
 * <Avatar name={member.name} picture={member.picture} />
 */
export function Avatar({
  name,
  picture,
  size = 'md',
  tone = 'paper',
  className = '',
}: {
  name: string;
  /** A photo's address; the initials when there is none or it fails. */
  picture?: string | null | undefined;
  /** 28, 40 (default) or 56 px. */
  size?: keyof typeof SIZES;
  /** `paper` (default) on white; `ink` for the signed-in person. */
  tone?: keyof typeof TONES;
  className?: string;
}) {
  const photo = picture ?? undefined;
  return (
    <AvatarPart
      aria-hidden="true"
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full leading-none font-medium ${SIZES[size]} ${TONES[tone]} ${className}`}
    >
      {photo !== undefined && <AvatarImage src={photo} alt="" className="size-full object-cover" />}
      <AvatarFallback>{initialsOf(name)}</AvatarFallback>
    </AvatarPart>
  );
}

/**
 * A person's initials in a round 40 px tile, with no photo: the shorthand Folium's settings used.
 *
 * @example
 * <PersonInitial name="Dra. Ana Gómez" tone="ink" />
 */
export function PersonInitial({ name, tone = 'paper' }: { name: string; tone?: keyof typeof TONES }) {
  return <Avatar name={name} tone={tone} />;
}
