import path from 'node:path';
import { existsSync } from 'node:fs';

export const courseDir = path.resolve(import.meta.dirname, '..');
export const repoDir = path.resolve(courseDir, '..');
export const workDir = path.join(courseDir, '.work');
export const assetsDir = path.join(workDir, 'assets');
export const compositionsDir = path.join(workDir, 'compositions');
export const templatesDir = path.join(workDir, 'templates');
export const framesDir = path.join(workDir, 'frames');
export const audioDir = path.join(workDir, 'audio');
export const outputDir = path.join(courseDir, 'output');
export const nodeModules = path.join(courseDir, 'node_modules');
export const ffmpeg = process.env.FFMPEG_PATH ?? path.join(nodeModules, '@ffmpeg-installer/linux-x64/ffmpeg');
export const ffprobe = process.env.FFPROBE_PATH ?? path.join(nodeModules, '@ffprobe-installer/linux-x64/ffprobe');
export const python = process.env.PYTHON ?? [path.join(repoDir, '.arena/video-venv/bin/python'), path.join(courseDir, '.venv/bin/python'), 'python3'].find(value => value === 'python3' || existsSync(value))!;
export const model = process.env.PIPER_MODEL ?? path.join(nodeModules, 'vowel-lab-voices-float/float.onnx');
export const voiceConfig = path.join(courseDir, 'voice/joe.onnx.json');
