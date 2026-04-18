const isDev = process.env.NODE_ENV !== "production";

export function logDebug(message: string, ...details: unknown[]) {
  if (isDev) {
    console.debug(message, ...details);
  }
}

export function logInfo(message: string, ...details: unknown[]) {
  if (isDev) {
    console.info(message, ...details);
  }
}

export function logWarn(message: string, ...details: unknown[]) {
  if (isDev) {
    console.warn(message, ...details);
  }
}

export function logError(message: string, ...details: unknown[]) {
  if (isDev) {
    console.error(message, ...details);
  }
}

