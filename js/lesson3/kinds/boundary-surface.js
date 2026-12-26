/**
 * Set for plates of kind `boundary-surface` (js/arche/c1-plates/kinds/boundary-surface.js, book cmrb): the kind's computed view built on the stage
 * by the shared cmrb set (cmrb-view.js).
 */
import * as kind from '../../arche/c1-plates/kinds/boundary-surface.js';
import { makeViewSet } from './cmrb-view.js';

export default function make(kit) { return makeViewSet(kit, kind); }
