import { useId } from 'react';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './ChoiceGroup.module.css';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface ChoiceGroupProps<T extends string> {
  options: ReadonlyArray<ChoiceOption<T>>;
  value: T | null;
  onChange: (value: T) => void;
  legend: string;
  name?: string;
}

/** Native radio inputs, styled as square rows. Arrow keys move between options. */
export function ChoiceGroup<T extends string>({
  options,
  value,
  onChange,
  legend,
  name,
}: ChoiceGroupProps<T>) {
  const autoName = useId();
  const groupName = name ?? autoName;
  return (
    <fieldset className={styles.fieldset}>
      <legend className={`${styles.legend} label`}>{legend}</legend>
      <div className={styles.group}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <label key={o.value} className={`${styles.option} ${selected ? styles.selected : ''}`}>
              <input
                type="radio"
                name={groupName}
                value={o.value}
                checked={selected}
                onChange={() => onChange(o.value)}
                className={styles.input}
              />
              <span className={styles.box} aria-hidden="true">
                {selected ? <PixelIcon name="check" size={3} className={styles.tick} /> : null}
              </span>
              <span className={styles.text}>{o.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
