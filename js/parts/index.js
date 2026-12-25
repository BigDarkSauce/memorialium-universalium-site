/**
 * Part registry. A spec names a part; the stage builds it from here and from nowhere else.
 *
 *   entry { ports(params) -> port table, build(ctx, params, ends, data), connector?, late?, load?(params) }
 *   late   built after the others and handed their footprints (ctx.neighbours)
 *   load   async data the part needs before it can be built
 *   symbol the part's schematic symbol (its schematic.js): the stage draws it in the diagram pose
 */
import { PORTS as board } from './board/ports.js';
import { PORTS as battery } from './battery/ports.js';
import { PORTS as switchKnife } from './switch-knife/ports.js';
import { PORTS as resistor } from './resistor/ports.js';
import { PORTS as lamp } from './lamp/ports.js';
import { PORTS as wire } from './wire/ports.js';
import { PORTS as compiled } from './compiled/ports.js';
import { portsFor as bilayerPorts } from './bilayer/ports.js';
import { build as buildBoard } from './board/build.js';
import { build as buildBattery } from './battery/build.js';
import { build as buildSwitch } from './switch-knife/build.js';
import { build as buildResistor } from './resistor/build.js';
import { build as buildLamp } from './lamp/build.js';
import { build as buildWire } from './wire/build.js';
import { build as buildBilayer } from './bilayer/build.js';
import { build as buildCompiled, loadCompiled } from './compiled/build.js';
import { PORTS as outline } from './outline/ports.js';
import { build as buildOutline } from './outline/build.js';
import { SYMBOL as boardSymbol } from './board/schematic.js';
import { SYMBOL as batterySymbol } from './battery/schematic.js';
import { SYMBOL as switchSymbol } from './switch-knife/schematic.js';
import { SYMBOL as resistorSymbol } from './resistor/schematic.js';
import { SYMBOL as lampSymbol } from './lamp/schematic.js';
import { PORTS as meter } from './meter/ports.js';
import { build as buildMeter } from './meter/build.js';
import { SYMBOL as meterSymbol } from './meter/schematic.js';
import { PORTS as fuse } from './fuse/ports.js';
import { build as buildFuse } from './fuse/build.js';
import { SYMBOL as fuseSymbol } from './fuse/schematic.js';
import { PORTS as scaleBar } from './scale-bar/ports.js';
import { build as buildScaleBar } from './scale-bar/build.js';

const fixed = (ports, build, extra = {}) => Object.freeze({ ports: () => ports, build, ...extra });
const compiledPart = (id) => fixed(compiled, buildCompiled, { load: () => loadCompiled(id) });

export const PARTS = Object.freeze({
  board: fixed(board, buildBoard, { symbol: boardSymbol }),
  battery: fixed(battery, buildBattery, { symbol: batterySymbol }),
  'switch-knife': fixed(switchKnife, buildSwitch, { symbol: switchSymbol }),
  resistor: fixed(resistor, buildResistor, { symbol: resistorSymbol }),
  lamp: fixed(lamp, buildLamp, { symbol: lampSymbol }),
  meter: fixed(meter, buildMeter, { symbol: meterSymbol }),
  fuse: fixed(fuse, buildFuse, { symbol: fuseSymbol }),
  wire: fixed(wire, buildWire, { connector: true }),
  bilayer: Object.freeze({ ports: bilayerPorts, build: buildBilayer, late: true }),
  kcsa: compiledPart('kcsa'),
  'atp-synthase': compiledPart('atp-synthase'),
  psii: compiledPart('psii'),
  cytb6f: compiledPart('cytb6f'),
  psi: compiledPart('psi'),
  outline: fixed(outline, buildOutline),
  'scale-bar': fixed(scaleBar, buildScaleBar),
});

export function partOf(name) {
  const entry = typeof name === 'string' && Object.hasOwn(PARTS, name) ? PARTS[name] : undefined;
  if (!entry) throw new RangeError(`unknown part "${name}"; known parts: ${Object.keys(PARTS).join(', ')}`);
  return entry;
}
