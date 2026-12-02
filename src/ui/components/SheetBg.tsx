import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './sheet.css';

/**
 * Подложка шторки. Рисуется в корне приложения (.app), а не внутри прокручиваемого экрана:
 * в Safari на iPhone прокручиваемая область — отдельный слой, и нижняя панель навигации
 * перекрывала шторку вместе с её кнопками.
 */
export function SheetBg({
  className,
  onClick,
  children,
}: {
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const root = typeof document !== 'undefined' ? (document.querySelector('.app') ?? document.body) : null;
  const el = (
    <div className={className ? `sheet-bg ${className}` : 'sheet-bg'} onClick={onClick}>
      {children}
    </div>
  );
  return root ? createPortal(el, root) : el;
}
