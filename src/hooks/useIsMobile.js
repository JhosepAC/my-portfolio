import useMediaQuery from './useMediaQuery';

/** Mobile layout preference. Uses the server snapshot (false) during SSR and hydration. */
const useIsMobile = (breakpoint = 768) => useMediaQuery(`(max-width: ${breakpoint}px)`);

export default useIsMobile;
