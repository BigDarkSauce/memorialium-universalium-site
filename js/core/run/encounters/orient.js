// Orient: the whole chapter and its question before any item; exposure, not scored, always S.
import { encounterType } from './_machine.js';

export default encounterType('orient', { scored: false, resolve: () => 'S' });
