import fs from 'fs';
import path from 'path';

const PINS_DIR = path.join(process.env.HOME!, '.config', 'stackman');
const PINS_FILE = path.join(PINS_DIR, 'pins.json');

type PinsData = Record<string, Record<string, boolean>>;

function readPins(): PinsData {
  try {
    if (!fs.existsSync(PINS_FILE)) return {};
    const content = fs.readFileSync(PINS_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return {};
  }
}

function writePins(data: PinsData): void {
  fs.mkdirSync(PINS_DIR, { recursive: true });
  fs.writeFileSync(PINS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getStackPins(stackName: string): Record<string, boolean> {
  const pins = readPins();
  return pins[stackName] || {};
}

export function setServicePin(stackName: string, serviceName: string, pinned: boolean): void {
  const pins = readPins();
  if (!pins[stackName]) pins[stackName] = {};
  pins[stackName][serviceName] = pinned;
  writePins(pins);
}

export function getAllPins(): PinsData {
  return readPins();
}
