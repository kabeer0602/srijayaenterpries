/**
 * Application Logger with timestamps and log levels
 */

const LOG_LEVELS = {
  INFO: '\x1b[36m[INFO]\x1b[0m',
  SUCCESS: '\x1b[32m[SUCCESS]\x1b[0m',
  WARN: '\x1b[33m[WARN]\x1b[0m',
  ERROR: '\x1b[31m[ERROR]\x1b[0m',
  DEBUG: '\x1b[35m[DEBUG]\x1b[0m',
};

function getTimestamp() {
  return new Date().toISOString();
}

const logger = {
  info: (msg, ...meta) => console.log(`${getTimestamp()} ${LOG_LEVELS.INFO} ${msg}`, ...meta),
  success: (msg, ...meta) => console.log(`${getTimestamp()} ${LOG_LEVELS.SUCCESS} ${msg}`, ...meta),
  warn: (msg, ...meta) => console.warn(`${getTimestamp()} ${LOG_LEVELS.WARN} ${msg}`, ...meta),
  error: (msg, ...meta) => console.error(`${getTimestamp()} ${LOG_LEVELS.ERROR} ${msg}`, ...meta),
  debug: (msg, ...meta) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`${getTimestamp()} ${LOG_LEVELS.DEBUG} ${msg}`, ...meta);
    }
  },
};

module.exports = logger;
