/**
 * The inks a figure mark may be painted with. Each is the design token --mu-<ink> of css/tokens.css, and
 * css/figure.css has one rule per ink. A description names an ink, never a colour (plan 3.7, 3.8).
 * tests/fig-dot-plot.test.mjs holds this list, the tokens and the stylesheet together.
 */
export const FIG_INKS = Object.freeze([
  'ink', 'ink-2', 'ink-3', 'ink-4', 'rule', 'rule-soft', 'paper', 'paper-lit', 'paper-2',
  'accent', 'accent-ink', 'accent-wash',
  'a', 'a-ink', 'a-wash', 'b', 'b-ink', 'b-wash', 'c', 'c-ink', 'c-wash', 'd', 'd-ink', 'd-wash', 'e', 'e-ink', 'e-wash',
]);
