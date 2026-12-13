import { settingsPanel } from '../../components/recipes';
import { Section } from '../../components/section/section';
import type { SectionLayout } from '../../components/section/section';
import { SegmentedChoice } from '../../components/segmented-choice/segmented-choice';

const LANGUAGES = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
] as const;

/** Each language keeps its own name. The host decides where to store the preference. */
export function LanguageSetting({
  label = 'Idioma',
  value,
  onChange,
  options = LANGUAGES,
  layout,
}: {
  label?: string;
  value: string;
  onChange: (locale: string) => void;
  options?: readonly { value: string; label: string }[];
  /** `beside` writes its name at the left on a computer, with no panel: a chapter of the page (see `Section`). */
  layout?: SectionLayout;
}) {
  return (
    <Section title={label} layout={layout} className={layout === 'beside' ? '' : 'min-w-0 grid-cols-1'}>
      <div className={layout === 'beside' ? 'lg:pt-3.5' : `${settingsPanel} py-[18px]`}>
        <SegmentedChoice
          label={label}
          value={value}
          options={options}
          onChange={(next) => {
            if (next !== value) {
              onChange(next);
            }
          }}
        />
      </div>
    </Section>
  );
}
