/**
 * Set for plates of kind `persistence` (js/arche/c1-plates/kinds/persistence.js, book cmrb): the kind's computed view built on the stage by the
 * shared cmrb set (cmrb-view.js): mercury jars, cisterns, sand heaps and gold blocks at their computed levels.
 */
import * as kind from '../../arche/c1-plates/kinds/persistence.js';
import { makeViewSet } from './cmrb-view.js';

export default function make(kit) { return makeViewSet(kit, kind); }
