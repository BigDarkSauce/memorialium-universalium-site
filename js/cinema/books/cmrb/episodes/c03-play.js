/**
 * Station c03 of Conscious Mind, Resonant Brain, "Cooperation and competition: the shunting network": the screenplay (pure data),
 * its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c03) and coverage/s1.json; words are our
 * own, from docs/rebuild/cmrb-study/phase3/ch01.md (D-F) and ch02.md (O-Q). Every number on screen is computed by
 * js/core/cmrb/shunting.js, signal.js, gate.js or c03-readout.js (the sets in c03-sets.js and c03-sets2.js draw with them).
 *
 * The argument, in order:
 *   tubes     uncoupled cells saturate or drown: the noise-saturation dilemma, and why cooperation and competition are everywhere
 *   pie       meaning lies in the ratios θ_i = I_i/I: brightness constancy and contrast
 *   derive-1  one row of B seats: x = B I_i/(A + I_i) saturates (step 1 of 4)
 *   derive-2  a share needs every crowd: on-centre off-surround signs (step 2)
 *   derive-3  the back door: x_i = B I_i/(A + I), shares kept, rate A + I (step 3)
 *   derive-4  the total B I/(A + I) < B: normalisation; the membrane equation recovered (step 4)
 *   window    the shift property and Weber law on a log ruler; Werblin; adaptation inside photoreceptors
 *   gardens   recurrent signals decide what is stored; the quenching threshold; the ABC theorem
 *   primacy   working memory as a primacy gradient, read out by a rehearsal wave
 */
import { indexOf } from '../../../dive-kit.js';
import { phonedAt } from './c04-parts.js';

const SCREENPLAY = {
  id: 'c03',
  title: 'Cooperation and competition: the shunting network',
  scenes: [
    {
      id: 'tubes', dur: 30, title: 'The noise-saturation dilemma',
      beats: [
        { at: 0.4, say: 'A cell can respond only over a small range of activity.', concept: 'noise-saturation dilemma' },
        { at: 4.0, say: 'Weak inputs: every column trembles, lost in its own noise.' },
        { at: 7.6, say: 'Medium inputs: the pattern on the card shows in the mercury.' },
        { at: 11.2, say: 'Strong inputs: every column jams at its ceiling B. Pattern gone.' },
        { at: 14.8, say: 'Yet cells with thousands of inputs do register patterns. How?' },
        { at: 18.4, say: 'Cooperation and competition solve it, in every cellular tissue.' },
        { at: 22.2, say: 'Balance recalls Yin and Yang; Bohr\'s complementarity shares the word, not the mechanism.' },
        { at: 26.0, say: 'Neither is good alone: out of balance, seizures and disorders follow.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.4, 0.5, 11.2], look: [0.4, -0.1, 0], span: 10 }, { at: 30, pos: [1.0, 0.9, 10.4], look: [0.6, 0, 0], span: 9.6 }], [[0, [0.1, 0.5, 0], 7.8]]),
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 7.6, dur: 1.4, stagger: 0.3 }, { at: 11.2, dur: 1.2, stagger: 0.3 }, { at: 18.4, dur: 1.6, stagger: 0.3 }],
      model: 'our pattern on twelve cells, A = B = 1',
    },
    {
      id: 'pie', dur: 24, title: 'Shares of a pie',
      beats: [
        { at: 0.4, say: 'Meaning lies in patterns: each input\'s share is θ_i = I_i / I.' },
        { at: 4.2, say: 'Dim the lamp or brighten it: the slices keep their angles.' },
        { at: 8.0, say: 'Shares always sum to one, whatever the total light.' },
        { at: 11.8, say: 'So a grey disk matches itself under any light: brightness constancy.' },
        { at: 15.6, say: 'On a darker ring its share grows, 0.556 to 0.714: contrast.' },
        { at: 19.6, say: 'Light the disk alone and its share rises too. Cells must compute this.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [-0.6, 2.6, 9.6], look: [-0.4, -0.4, 0], span: 9.4 }, { at: 11, pos: [0.4, 1.8, 10.2], look: [0.6, -0.2, 0], span: 9.8 }, { at: 24, pos: [0.6, 1.4, 10.4], look: [0.8, 0, 0], span: 9.8 }], [[0, [-2.6, 0.5, 0], 4.8], [12.5, [2.6, 0.4, 0], 5.2]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.8, dur: 2.0, lift: 0.5, stagger: 0.4 }, { at: 19.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'derive-1', dur: 28, title: 'Step 1: a row of seats on its own',
      beats: [
        { at: 0.4, say: 'A cell has finitely many sites: picture a row of B seats.' },
        { at: 4.2, say: 'Guests at the front door fill empty seats: rate (B − x)·I_i.' },
        { at: 8.0, say: 'Seated guests also drift out by themselves: rate A·x.' },
        { at: 11.8, say: 'At rest the two balance, so x = B·I_i / (A + I_i).' },
        { at: 15.6, say: 'Write I_i = θ_i·I, and grow every crowd a hundredfold.' },
        { at: 19.6, say: 'Every row fills toward B: the shares 0.5, 0.3, 0.2 are lost.' },
        { at: 23.6, say: 'Each row sees only its own door, so it cannot know the total.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0.3, 0.6, 11.4], look: [0.3, 0, 0], span: 10.6 }, { at: 28, pos: [0.6, 0.9, 11.0], look: [0.4, 0, 0], span: 10.6 }], [[0, [-2.7, -0.4, -0.45], 5.6], [12.5, [2.7, 0.15, 0], 5.4], [20.3, [-2.7, -0.4, -0.45], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.8, dur: 1.4, stagger: 0.3 }, { at: 15.6, dur: 1.2, stagger: 0.3 }],
      model: 'A = B = 1, θ = (0.5, 0.3, 0.2)',
    },
    {
      id: 'derive-2', dur: 22, title: 'Step 2: a share needs every crowd',
      beats: [
        { at: 0.4, say: 'To keep its share, row i must know every crowd.' },
        { at: 4.0, say: 'Its share is θ_i = I_i divided by the sum of all crowds.' },
        { at: 7.6, say: 'I_i sits above and below the line: raising it raises θ_i.' },
        { at: 11.2, say: 'Each other crowd sits only below: raising it lowers θ_i.' },
        { at: 14.8, say: 'Excite your own row, inhibit all others: on-centre, off-surround.' },
        { at: 18.6, say: 'These signs are necessary. Does this wiring suffice? Next step.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0.4, 0.8, 11.2], look: [0.3, 0, 0], span: 10.6 }, { at: 22, pos: [0.0, 0.6, 11.4], look: [0.2, 0, 0], span: 10.6 }], [[0, [-2.7, -0.4, -0.45], 5.6], [4.7, [2.7, 0.15, 0], 5.4], [15.5, [-2.7, -0.4, -0.45], 5.6]]),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.3 }, { at: 7.6, dur: 1.4, stagger: 0.3 }, { at: 11.2, dur: 1.4, stagger: 0.3 }, { at: 14.8, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'derive-3', dur: 30, title: 'Step 3: the back door',
      beats: [
        { at: 0.4, say: 'Open a back door: the other crowds send seated guests out.' },
        { at: 4.2, say: 'Leaving rate: guests seated times the other crowds, x·J_i.' },
        { at: 8.0, say: 'At rest, gather every term that multiplies x.' },
        { at: 11.8, say: 'The small miracle: own crowd plus the others is the whole crowd I.' },
        { at: 15.6, say: 'So x_i = B·I_i / (A + I), and the total sits below.', concept: 'shunting on-centre off-surround network' },
        { at: 19.6, say: 'Grow the crowds a hundredfold: rows settle at 50, 30, 20 percent.' },
        { at: 23.4, say: 'Shares kept at every intensity: the dilemma is solved.' },
        { at: 26.8, say: 'Bigger crowds also settle faster: the approach rate is A + I.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [-0.2, 0.7, 11.4], look: [0.2, 0, 0], span: 10.8 }, { at: 30, pos: [0.4, 1.0, 11.2], look: [0.4, 0, 0], span: 10.8 }], [[0, [-2.7, -0.4, -0.45], 5.6], [4.9, [2.7, 0.15, 0], 5.4], [20.3, [-2.7, -0.4, -0.45], 5.6]]),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.3 }, { at: 8.0, dur: 1.2, stagger: 0.3 }, { at: 11.8, dur: 1.2, stagger: 0.3 }, { at: 15.6, dur: 1.2, stagger: 0.3 }],
      model: 'A = B = 1, θ = (0.5, 0.3, 0.2)',
    },
    {
      id: 'derive-4', dur: 28, title: 'Step 4: a bounded total, and the membrane',
      beats: [
        { at: 0.4, say: 'Sum the rows: total activity x = B·I / (A + I).' },
        { at: 4.2, say: 'However bright, the total creeps toward B and never passes: normalisation.', concept: 'ratio processing and normalisation' },
        { at: 8.0, say: 'Limited capacity: with the total bounded, one rising means others fall.' },
        { at: 11.8, say: 'Ratios at any total: infinite dynamic range, by automatic gain control.' },
        { at: 15.6, say: 'Bounded shares behave like probabilities that change in real time.' },
        { at: 19.6, say: 'Now a neuron\'s membrane equation, term by term.' },
        { at: 23.6, say: 'Set V = x, V+ = B, the others zero: the very same network.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [-0.6, 0.6, 10.6], look: [-0.6, 0, 0], span: 9.8 }, { at: 18, pos: [0.4, 0.6, 10.8], look: [0.4, 0, 0], span: 10.4 }, { at: 28, pos: [0.8, 0.7, 10.8], look: [0.8, 0, 0], span: 10.4 }], [[0, [-2.3, 0.0, 0], 4.6], [20.3, [3.5, 0.4, -0.2], 7.2]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 19.6, dur: 1.4, stagger: 0.3 }, { at: 23.6, dur: 1.2, stagger: 0.3 }],
      hold: { at: 18.8, id: 'brightness' },
      model: 'A = B = 1',
    },
    {
      id: 'window', dur: 32, title: 'A window that slides',
      beats: [
        { at: 0.4, say: 'Plot a cell\'s response against the logarithm of its own input.' },
        { at: 4.2, say: 'x = B·e^K / (A + e^K + J), with J the surround.' },
        { at: 8.0, say: 'Raise the surround: the whole curve slides right, its shape unchanged.', concept: 'Weber law and shift property' },
        { at: 11.8, say: 'The slide: S = ln((A + J2)/(A + J1)), ln 5 here.' },
        { at: 15.6, say: 'Half maximum at e^K = A + J: needed input grows with surround.' },
        { at: 19.4, say: 'Werblin\'s mudpuppy retina: curves shifted; the shrunken ones never appeared.' },
        { at: 23.4, say: 'Photoreceptors adapt in time: a transmitter gate divides by recent light.' },
        { at: 27.6, say: 'A step from 10 to 20 flashes double, then settles.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0.0, 0.8, 11.0], look: [0.0, 0.1, 0], span: 10.4 }, { at: 22, pos: [0.2, 0.9, 11.0], look: [0.2, 0.2, 0], span: 10.4 }, { at: 32, pos: [0.4, 1.0, 10.8], look: [0.4, 0.3, 0], span: 10.4 }], [[0, [0, 0.3, 0], 9.0]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 11.8, dur: 1.2, stagger: 0.3 }, { at: 19.4, dur: 1.4, stagger: 0.3 }, { at: 23.4, dur: 1.6, stagger: 0.3 }],
      model: 'our parameters: A = B = 1, J = 1 and 9; gate A = B = 1',
    },
    {
      id: 'gardens', dur: 44, title: 'Four gardens',
      beats: [
        { at: 0.4, say: 'Now feedback: each cell excites itself and inhibits all others.' },
        { at: 4.2, say: 'The signal f(x) a cell sends back decides what is stored.', concept: 'signal functions' },
        { at: 8.2, say: 'Linear signal: every share is kept, and the noise with it.' },
        { at: 12.2, say: 'Slower than linear: all end equal. Faster: the largest takes all.' },
        { at: 16.2, say: 'Only faster-than-linear suppresses noise, but it crowns a single winner.' },
        { at: 20.2, say: 'A sigmoid quenches the small and stores the large.', concept: 'quenching threshold' },
        { at: 24.2, say: 'Raise its threshold: one winner. Lower it: more survive.' },
        { at: 28.2, say: 'Advantaged populations grow richer: near-vertical lines drift toward vertical.' },
        { at: 32.2, say: 'Badly designed competition can cycle, or even turn chaotic.' },
        { at: 36.2, say: 'Unlike a garden, memory can be cleared and replanted.' },
        { at: 40.2, say: 'One shared level keeps such competition stable: the ABC theorem.', concept: 'ABC theorem' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0, 3.0, 11.0], look: [0, -0.1, 0], span: 10.4 }, { at: 16, pos: [0.4, 2.6, 10.6], look: [0.2, -0.3, 0], span: 10.2 }, { at: 30, pos: [-0.3, 2.8, 10.8], look: [0, -0.2, 0], span: 10.2 }, { at: 44, pos: [0, 3.2, 11.0], look: [0, 0.1, 0], span: 10.4 }], [[0, [0, 0, -0.4], 9.6], [8.9, [-2.3, -0.7, 0], 4.8], [16.9, [2.3, -0.7, 0], 4.8], [24.9, [0, 0, -0.4], 9.6]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 16.6, dur: 1.2, stagger: 0.3 }, { at: 24.2, dur: 1.2, stagger: 0.3 }, { at: 36.2, dur: 1.4, stagger: 0.3 }],
      model: 'our gardens: A = 0.1, B = 1, start (0.30, 0.25, 0.20, 0.05, 0.02)',
    },
    {
      id: 'primacy', dur: 24, title: 'Springs on one sheet',
      beats: [
        { at: 0.4, say: 'Working memory holds a phone number until dialled, or a distraction wipes it.' },
        { at: 4.0, say: 'Items arrive in order and are stored as a gradient: first largest.' },
        { at: 7.6, say: 'Each spring pushes itself up; the shared sheet presses all down.' },
        { at: 11.2, say: 'Balanced, under membrane laws, the gradient holds; additive cells would not.' },
        { at: 14.8, say: 'Recall: a rehearsal wave lowers one plate equally toward every spring.' },
        { at: 18.2, say: 'The tallest touches first, is performed, then clicks down.' },
        { at: 21.4, say: 'Size alone gives the order: 1, 2, 3, 4.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0.2, 0.9, 10.0], look: [0, -0.2, 0], span: 8.6 }, { at: 24, pos: [0.6, 1.6, 9.6], look: [0, -0.2, 0], span: 8.6 }], [[0, [0, 0.1, 0], 5.8]]),
      shots: [{ at: 0.4, dur: 2.6, lift: 0.7, stagger: 0.5 }, { at: 4.2, dur: 0.8, stagger: 0.2 }, { at: 5.4, dur: 0.8, stagger: 0.2 }, { at: 6.6, dur: 0.8, stagger: 0.2 }, { at: 7.8, dur: 0.8, stagger: 0.2 }, { at: 14.8, dur: 1.0, stagger: 0.2 }],
      model: 'our toy gradient (0.5, 0.4, 0.3, 0.2), threshold 0.6',
    },
    {
      id: 'coda', dur: 8, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So competition is not about winning?' },
        { at: 3.0, who: 'Ground', say: 'Here it is how every cell keeps its share.' },
        { at: 5.6, say: 'Next: feeling\'s first circuits, conditioning and the gated dipole.' },
      ],
      camera: phonedAt([{ at: 1.5, pos: [0, 1.2, 10.4], look: [0, 0, 0], span: 9 }, { at: 8, pos: [0, 2.6, 12.4], look: [0, 0, 0], span: 10 }], [[0, [0, 0, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.5 }],
    },
  ],
};
/** The kit names a shot's formation `${scene}#${k}`; the play carries those keys so the contract can look formations up. */
export const PLAY = Object.freeze({ ...SCREENPLAY, scenes: SCREENPLAY.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Lateral inhibition and Weber–Fechner law, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Lateral_inhibition',
  note: 'Captions are our own words after Grossberg, Conscious Mind, Resonant Brain (2021), chapters 1 and 2; no figure is reproduced. Every number on screen is computed (js/core/cmrb/shunting.js, signal.js, gate.js, c03-readout.js); parameters marked "our" are ours.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

/** Anchors this film adds to the station's palette (concrete nouns of the shared lexicon). */
export const ANCHORS = Object.freeze({
  domain: 'Workshop',
  anchors: Object.freeze([
    Object.freeze({ noun: 'lantern', shares: 'one light that scales every reflectance alike' }),
    Object.freeze({ noun: 'door', shares: 'an entrance whose crowd sets the rate of filling' }),
    Object.freeze({ noun: 'spring', shares: 'pushes itself up, as a cell excites itself' }),
    Object.freeze({ noun: 'valve', shares: 'a shaped opening that turns height into flow' }),
  ]),
});

export const CAST = Object.freeze([
  part('finitely many excitable sites', 'jar', 'glass', 'tubes', 'a cell whose activity can only lie between 0 and its ceiling B',
    'a glass tube of fixed height that mercury can fill only to the top', 'c03.tubes',
    'real cells are coupled to each other; the threads between tubes show interaction, not better tubes, is the cure'),
  part('ratios of a pattern', 'honey', 'honey', 'pie', 'the shares θ_i = I_i / I, which sum to one and ignore the total',
    'slices of one round dish of honey, whose angles stay put as the lamp dims', 'c03.pie',
    'the pie is given whole; a cell has to compute its share from inputs it cannot see'),
  part('the shunting derivation', 'theatre seats', 'stone', 'derive-1', 'activity x_i, the number of a cell\'s B sites that are excited',
    'guests seated in a row of B seats, filled through a front door and emptied through a back door', 'c03.derive-1',
    'sites are switched by inputs, not by choice; there is no usher, only a rate proportional to the other crowds'),
  part('normalisation of the total', 'mercury', 'mercury', 'derive-4', 'the total activity B·I/(A + I), bounded by B however bright the input',
    'mercury columns whose sum rises toward a ceiling line it never crosses', 'c03.derive-1-total',
    'mercury is conserved exactly; the network total only approaches B from below and is not poured between cells'),
  part('the Weber shift property', 'ruler', 'brass', 'window', 'the response curve against ln I, slid by S = ln((A + J2)/(A + J1)) when the surround grows',
    'one brass curve sliding along a ruler marked in powers of ten, without changing shape', 'c03.window',
    'the window width is not an extra assumption; it is computed from the equation, as the half-maximum shows'),
  part('signal functions decide what is stored', 'root', 'water', 'gardens', 'the signal f(x) each cell feeds back, whose shape decides the stored pattern',
    'gardens drinking from one cistern through valves shaped like f, growing by their own height', 'c03.gardens',
    'memory can be reset, unlike growth; and the network total is bounded, not a fixed amount of water'),
  part('a primacy gradient in working memory', 'rubber sheet', 'wax', 'primacy', 'item activities stored largest first, read out largest first',
    'springs under one shared sheet, touched by a lowering plate tallest first', 'c03.primacy',
    'real surround inhibition weakens with distance; the plate stands for a threshold plus a uniform wave'),
]);
