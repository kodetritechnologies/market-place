export const logger = {
  info(msg: string, meta?: Record<string, unknown>) {
    console.log(JSON.stringify({ level: 'info', time: new Date().toISOString(), msg, ...(meta ? { meta } : {}) }));
  },
  warn(msg: string, meta?: Record<string, unknown>) {
    console.warn(JSON.stringify({ level: 'warn', time: new Date().toISOString(), msg, ...(meta ? { meta } : {}) }));
  },
  error(msg: string, err?: unknown) {
    const detail = err instanceof Error ? err.message : err;
    console.error(JSON.stringify({ level: 'error', time: new Date().toISOString(), msg, err: detail }));
  },
};
