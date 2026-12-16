import { Logger } from '@nestjs/common';
import { waitUntil } from '@vercel/functions';

const logger = new Logger('Background');

export function runInBackground(task: Promise<unknown>, label = 'task'): void {
  const safeTask = task.catch((err) =>
    logger.error(`${label} failed`, err instanceof Error ? err.stack : err),
  );

  if (process.env.VERCEL) {
    waitUntil(safeTask);
  }
}
