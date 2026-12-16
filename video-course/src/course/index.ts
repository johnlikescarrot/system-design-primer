import foundations from './01-foundations.js';
import infrastructure from './02-infrastructure.js';
import data from './03-data.js';
import protocols from './04-protocols.js';
import casesA from './05-cases-a.js';
import casesB from './06-cases-b.js';
import objects from './07-object-oriented.js';
import interviews from './08-interviews.js';
import type { Module, Scene } from './types.js';

export const modules: Module[] = [foundations, infrastructure, data, protocols, casesA, casesB, objects, interviews];
export const scenes: Scene[] = modules.flatMap(module => module.scenes);
export const sceneModule = new Map(scenes.map(scene => [scene.id, modules.find(module => module.scenes.includes(scene))!]));
export const totalWords = scenes.reduce((sum, scene) => sum + scene.narration.split(/\s+/).length, 0);
