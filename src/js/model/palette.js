/**
 * model/palette.js – fallback colours for top-level codes without a colour.
 *
 * Okabe–Ito palette (colour-blind safe), used in turn. Sub-codes without a
 * colour inherit their parent's colour (model/build-code-rows.js).
 */
const PALETTE = ["#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#D55E00", "#CC79A7", "#999999"];
