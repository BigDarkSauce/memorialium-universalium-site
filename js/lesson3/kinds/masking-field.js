/**
 * Set for plates of kind `masking-field` (js/arche/c1-plates/kinds/masking-field.js, book cmrb): the kind's computed view built on the stage by the
 * shared cmrb set (cmrb-view.js): mercury jars, cisterns, sand heaps and gold blocks at their computed levels.
 */
import * as kind from '../../arche/c1-plates/kinds/masking-field.js';
import { makeViewSet } from './cmrb-view.js';

export default function make(kit) { return makeViewSet(kit, kind); }
