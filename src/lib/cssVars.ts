import type { CSSProperties } from 'react';

/**
 * Dynamic values (a category's colour, the font scale) reach CSS as custom properties; the rules
 * that use them live in the stylesheets. `style={cssVars({ '--song-color': color })}`
 */
export const cssVars = (vars: Record<`--${string}`, string | number>) => vars as CSSProperties;
