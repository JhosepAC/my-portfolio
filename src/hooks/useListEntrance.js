import { useImperativeHandle, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { EASE, MOTION } from '../utils/motionVariants';

// Explicit presence state restores an item interrupted halfway through its exit.
// Items start visible so prerendered HTML/CSS never hides project content.
export default function useListEntrance(forwardedRef, index = 0) {
    const localRef = useRef(null);
    const reduced = useReducedMotion();
    useImperativeHandle(forwardedRef, () => localRef.current);
    return {
        ref: localRef,
        initial: false,
        animate: { opacity: 1, y: 0 },
        transition: { duration: reduced ? 0 : MOTION.enter, ease: EASE, delay: reduced ? 0 : Math.min(index, 3) * 0.045 },
    };
}
