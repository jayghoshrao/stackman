import { Router, Request, Response } from 'express';
import { spawn } from 'child_process';
import path from 'path';
import { getAllStacks, getStackInfo } from '../lib/docker.js';
import { getAllPins, getStackPins, setServicePin } from '../lib/pins.js';

const router = Router();

const STACKS_ROOT = process.env.STACKS_ROOT || path.join(process.env.HOME!, 'docker');
const SCRIPTS_DIR = process.env.SCRIPTS_DIR || path.join(STACKS_ROOT, '__scripts__');
const STACK_SCRIPT = path.join(SCRIPTS_DIR, 'stack');

const ALLOWED_COMMANDS = new Set([
  'update', 'up', 'down', 'restart', 'pull', 'logs', 'ps', 'start', 'stop', 'recreate',
]);

// GET /api/stacks
router.get('/', async (_req: Request, res: Response) => {
  try {
    const [stacks, allPins] = await Promise.all([getAllStacks(), Promise.resolve(getAllPins())]);
    const result = stacks.map(stack => ({
      ...stack,
      services: stack.services.map(service => ({
        ...service,
        isPinned: !!(allPins[stack.name]?.[service.name]),
        hasUpdate: false,
        latestTag: undefined,
      })),
    }));
    res.json(result);
  } catch (err) {
    console.error('Error getting stacks:', err);
    res.status(500).json({ error: 'Failed to get stacks' });
  }
});

// GET /api/stacks/:name/status
router.get('/:name/status', async (req: Request, res: Response) => {
  try {
    const { name } = req.params;
    const stackDir = path.join(STACKS_ROOT, name);
    const [stackInfo, stackPins] = await Promise.all([
      getStackInfo(stackDir),
      Promise.resolve(getStackPins(name)),
    ]);
    const result = {
      ...stackInfo,
      services: stackInfo.services.map(service => ({
        ...service,
        isPinned: !!(stackPins[service.name]),
        hasUpdate: false,
        latestTag: undefined,
      })),
    };
    res.json(result);
  } catch (err) {
    console.error('Error getting stack status:', err);
    res.status(500).json({ error: 'Failed to get stack status' });
  }
});

// POST /api/stacks/:name/command
router.post('/:name/command', (req: Request, res: Response) => {
  const { name } = req.params;
  const { command } = req.body;

  if (!command || !ALLOWED_COMMANDS.has(command)) {
    res.status(400).json({ error: `Command not allowed. Allowed: ${[...ALLOWED_COMMANDS].join(', ')}` });
    return;
  }

  const env = { ...process.env, STACKS_ROOT };
  const child = spawn(STACK_SCRIPT, [name, command], {
    env,
    timeout: 600000,
  });

  let stdout = '';
  let stderr = '';

  child.stdout.on('data', (data: Buffer) => { stdout += data.toString(); });
  child.stderr.on('data', (data: Buffer) => { stderr += data.toString(); });

  child.on('close', (code: number | null) => {
    if (code === 0) {
      res.json({ success: true, stdout, stderr });
    } else {
      res.status(500).json({ success: false, stdout, stderr, exitCode: code });
    }
  });

  child.on('error', (err: Error) => {
    res.status(500).json({ success: false, error: err.message, stderr });
  });
});

// PATCH /api/stacks/:name/services/:service/pin
router.patch('/:name/services/:service/pin', (req: Request, res: Response) => {
  const { name, service } = req.params;
  const { pinned } = req.body;

  if (typeof pinned !== 'boolean') {
    res.status(400).json({ error: 'pinned must be a boolean' });
    return;
  }

  try {
    setServicePin(name, service, pinned);
    res.json({ success: true, stack: name, service, pinned });
  } catch (err) {
    console.error('Error setting pin:', err);
    res.status(500).json({ error: 'Failed to set pin state' });
  }
});

export default router;
