const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    // Ensure logs directory exists
    this.logsDir = path.join(__dirname, '..', 'logs');
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  formatMessage(level, message, ...args) {
    const timestamp = new Date().toISOString();
    const formattedMessage = typeof message === 'string' ? message : JSON.stringify(message);
    const additionalArgs = args.length > 0 ? ' ' + args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg) : arg
    ).join(' ') : '';
    
    return `[${timestamp}] [${level.toUpperCase()}] ${formattedMessage}${additionalArgs}`;
  }

  writeToFile(level, message) {
    const date = new Date().toISOString().split('T')[0];
    const logFileName = `${date}-${level}.log`;
    const logFilePath = path.join(this.logsDir, logFileName);

    fs.appendFileSync(logFilePath, message + '\n');
  }

  log(level, message, ...args) {
    const formattedMessage = this.formatMessage(level, message, ...args);
    
    // Console output with colors
    switch (level) {
      case 'error':
        console.error('\x1b[31m%s\x1b[0m', formattedMessage); // Red
        break;
      case 'warn':
        console.warn('\x1b[33m%s\x1b[0m', formattedMessage); // Yellow
        break;
      case 'info':
        console.info('\x1b[36m%s\x1b[0m', formattedMessage); // Cyan
        break;
      case 'debug':
        if (process.env.NODE_ENV === 'development') {
          console.debug('\x1b[35m%s\x1b[0m', formattedMessage); // Magenta
        }
        break;
      default:
        console.log(formattedMessage);
    }

    // Write to file in production
    if (process.env.NODE_ENV === 'production' || level === 'error') {
      this.writeToFile(level, formattedMessage);
    }
  }

  error(message, ...args) {
    this.log('error', message, ...args);
  }

  warn(message, ...args) {
    this.log('warn', message, ...args);
  }

  info(message, ...args) {
    this.log('info', message, ...args);
  }

  debug(message, ...args) {
    this.log('debug', message, ...args);
  }
}

module.exports = new Logger();
