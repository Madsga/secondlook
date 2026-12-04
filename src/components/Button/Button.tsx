import type { MouseEventHandler, ReactNode, Ref } from 'react';
import { Link } from 'react-router-dom';
import { PixelIcon } from '../PixelIcon/PixelIcon';
import styles from './Button.module.css';

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: 'arrow';
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  /** Renders a router link instead of a button */
  to?: string;
  /** Router state passed with the link */
  state?: unknown;
  type?: 'button' | 'submit';
  children: ReactNode;
  className?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  linkRef?: Ref<HTMLAnchorElement>;
  'aria-describedby'?: string;
}

export function Button({
  variant = 'primary',
  icon,
  disabled = false,
  onClick,
  to,
  state,
  type = 'button',
  children,
  className = '',
  buttonRef,
  linkRef,
  ...rest
}: ButtonProps) {
  const cls = `${styles.button} ${styles[variant]} ${icon ? styles.withIcon : ''} ${
    variant !== 'secondary' ? 'on-dark' : ''
  } ${className}`;
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      {icon ? <PixelIcon name={icon} /> : null}
    </>
  );
  if (to && !disabled) {
    return (
      <Link to={to} state={state} className={cls} onClick={onClick} ref={linkRef} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type={type}
      className={cls}
      disabled={disabled}
      onClick={onClick}
      ref={buttonRef}
      {...rest}
    >
      {content}
    </button>
  );
}
