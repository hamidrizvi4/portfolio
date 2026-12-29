import { motionValue } from 'framer-motion';

/**
 * What the hero tells the site shell, without either importing the other.
 *
 * heroProgress: 0 → 1 while the head-turn frames load. Stays 1 on pages with
 *   no hero, so the preloader's ring only waits when there is something to wait for.
 * heroLight: true while the white part of the hero sits under the header, so
 *   the header, cursor, and orb label switch to dark-on-light. null until the
 *   hero first measures itself.
 */
export const heroProgress = motionValue(1);
export const heroLight = motionValue<boolean | null>(null);
