import {makeT} from '../../kitV2';
import {buildObby} from '../obby/Main';
import words from './words.json';

const T = makeT(words as any);
export const DURATION_S = 66;
const R = buildObby(words as any, {
  EAR: T('earth') - 0.5, N1: T('level'), N2: T('level', 2), N3: T('level', 3), PES: T('and', 2), N4: T('level', 4), N5: T('and', 3), ALL: T('gravity', 2), EST: T('this', 2), END: T('which') - 0.3, keys: /x/,
}, {
  hook: ['GRAVITY', 'OBBY'], earth: ['EARTH', 'JUMP: 0.5 M'], moon: ['LEVEL 1 · MOON', '3 METERS'], mars: ['LEVEL 2 · MARS', '1.3 METERS'], jup: ['LEVEL 3 · JUPITER', '20 CM'],
  jup2: ['YOU WEIGH', 'x2.5'], pluto: ['LEVEL 4 · PLUTO', '8 METERS'], fin: ['FINAL LEVEL', 'ASTEROID'], esc: ['IF YOU JUMP…', 'YOU NEVER RETURN'], robot: ['IT REALLY HAPPENED', 'JAPANESE ROBOT 2005'],
  end: ['WHERE WOULD', 'YOU JUMP?'], thumb: ['I JUMPED AND', 'NEVER CAME BACK 😱'],
}, 'obbyen/mezcla.wav', DURATION_S);
export const ObbyEnShort = R.Short;
export const ObbyEnThumb = R.Thumb;
