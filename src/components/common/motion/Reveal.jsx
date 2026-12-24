import {m} from 'motion/react';
import {EASE} from '../../../utils/motionVariants';

// Unused by the current sections; kept as a visible-by-default wrapper for future use.
const Reveal = ({
    children,
    delay = 0,
    className,
    style,
}) => (
    <m.div
        className={className}
        style={style}
        initial={false}
        animate={{opacity: 1, x: 0, y: 0}}
        transition={{duration: 0.6, ease: EASE, delay}}
    >
        {children}
    </m.div>
);

export default Reveal;
