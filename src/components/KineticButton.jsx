import React, { useRef } from 'react';

/**
 * Awwwards-inspired kinetic button (bleibtgleich.dev DNA):
 * - Dual-layer vertical rolling label on hover/focus
 * - Sliding shutter invert backdrop
 * - Subtle magnetic cursor attraction on desktop pointer devices
 */
export default function KineticButton({
  children,
  label,
  icon,
  trailingIcon,
  variant = 'primary', // 'primary' | 'secondary' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  fullWidth = false,
  magnetic = true,
  className = '',
  style,
  type = 'button',
  disabled = false,
  onClick,
  ...rest
}) {
  const btnRef = useRef(null);

  const handlePointerMove = (e) => {
    if (!magnetic || disabled || e.pointerType === 'touch') return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3.5;
    el.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
    el.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
  };

  const handlePointerLeave = () => {
    const el = btnRef.current;
    if (!el) return;
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  };

  const textContent = label ?? (typeof children === 'string' ? children : null);

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`kbtn kbtn-${variant} kbtn-${size} ${fullWidth ? 'kbtn-full' : ''} ${className}`}
      style={style}
      {...rest}
    >
      <span className="kbtn-shutter" aria-hidden="true" />
      <span className="kbtn-inner">
        {icon && <span className="kbtn-icon">{icon}</span>}
        {textContent ? (
          <span className="kbtn-roll">
            <span className="kbtn-roll-line kbtn-roll-primary">{textContent}</span>
            <span className="kbtn-roll-line kbtn-roll-clone" aria-hidden="true">
              {textContent}
            </span>
          </span>
        ) : (
          <span className="kbtn-custom">{children}</span>
        )}
        {trailingIcon && <span className="kbtn-trailing">{trailingIcon}</span>}
      </span>
    </button>
  );
}
