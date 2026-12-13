import { settingsPanel } from '../../components/recipes';
import { Section } from '../../components/section/section';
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
}: {
  label?: string;
  value: string;
  onChange: (locale: string) => void;
  options?: readonly { value: string; label: string }[];
}) {
  return (
    <Section title={label} className="min-w-0 grid-cols-1">
      <div className={`${settingsPanel} py-[18px]`}>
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
