import { useId, useState, type Ref } from 'react';
import { copy } from '../../copy';
import styles from './ReasonField.module.css';

export interface ReasonFieldProps {
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  /** Force the error to show, e.g. after a submit attempt */
  showErrors?: boolean;
  textareaRef?: Ref<HTMLTextAreaElement>;
}

export function reasonError(value: string, min: number, max: number): string | null {
  const n = value.trim().length;
  if (n < min) return copy.reasonTooShort(min);
  if (n > max) return copy.reasonTooLong(max);
  return null;
}

/** Validates on blur, clears the error as soon as the value is valid. */
export function ReasonField({
  value,
  onChange,
  min,
  max,
  showErrors = false,
  textareaRef,
}: ReasonFieldProps) {
  const id = useId();
  const helperId = useId();
  const errorId = useId();
  const counterId = useId();
  const [touched, setTouched] = useState(false);
  const error = reasonError(value, min, max);
  const visibleError = (touched || showErrors) && error ? error : null;
  const length = value.trim().length;

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className="label">
          {copy.reasonLabel}
        </label>
        <span id={counterId} className={`label ${length > max ? styles.over : ''}`}>
          {copy.reasonCounter(length, max)}
        </span>
      </div>
      <textarea
        id={id}
        ref={textareaRef}
        className={`${styles.textarea} ${visibleError ? styles.invalid : ''}`}
        value={value}
        rows={3}
        required
        aria-invalid={visibleError ? true : undefined}
        aria-describedby={`${visibleError ? `${errorId} ` : ''}${helperId} ${counterId}`}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setTouched(true)}
      />
      {visibleError ? (
        <p id={errorId} className={styles.error}>
          <span aria-hidden="true" className={styles.errorMark}>
            !
          </span>
          {visibleError}
        </p>
      ) : null}
      <p id={helperId} className={styles.helper}>
        {copy.reasonHelper}
      </p>
    </div>
  );
}
