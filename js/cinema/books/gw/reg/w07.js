import { INDEX } from '../episodes/w07-play.js';

export const REG = Object.freeze({ episode: 'w07', load: () => import('../episodes/w07.js'), told: INDEX });
