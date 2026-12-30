// The season follows the visitor's date; no three.js here, so the page can show it before the scene loads.
export const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
export const seasonOf = date => SEASONS[Math.floor(((date.getMonth() + 1) % 12) / 3)];
