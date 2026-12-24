import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'iframe',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Shared dialog behavior: locks page scroll, moves focus inside on open,
 * traps Tab/Shift+Tab, closes on Escape and restores focus to the trigger.
 * Attach the returned ref to the element carrying role="dialog".
 */
export function useDialogA11y(isOpen, onClose) {
    const dialogRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const previouslyFocused = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const getFocusable = () => {
            const node = dialogRef.current;
            if (!node) return [];
            return [...node.querySelectorAll(FOCUSABLE_SELECTOR)]
                .filter(element => !element.hasAttribute('inert') && element.getAttribute('aria-hidden') !== 'true');
        };

        const focusTimer = requestAnimationFrame(() => {
            const node = dialogRef.current;
            if (!node) return;
            const [first] = getFocusable();
            (first || node).focus({ preventScroll: true });
        });

        const handleKeyDown = event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onCloseRef.current?.();
                return;
            }
            if (event.key !== 'Tab') return;
            const node = dialogRef.current;
            if (!node) return;
            const focusable = getFocusable();
            if (!focusable.length) {
                event.preventDefault();
                node.focus({ preventScroll: true });
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const active = document.activeElement;
            if (event.shiftKey && (active === first || !node.contains(active))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (active === last || !node.contains(active))) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            cancelAnimationFrame(focusTimer);
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
            if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
                previouslyFocused.focus({ preventScroll: true });
            }
        };
    }, [isOpen]);

    return dialogRef;
}
