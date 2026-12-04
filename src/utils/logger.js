const fs = require('fs');
const path = require('path');
const config = require('../config');
const requestContext = require('./requestContext');

/**
 * Logger simples, sem dependências externas, com suporte a camadas.
 *
 * Formato de cada linha:
 *   2026-12-01T20:00:00.000Z [INFO ] [SERVICE:PurchaseService] [req:3f2a...] [user:1] Mensagem {"meta":"..."}
 *
 * - Escreve no console e (opcionalmente) em logs/app.log.
 * - Campos sensíveis (senha, token, etc.) são mascarados automaticamente.
 */

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const SENSITIVE_KEYS = ['password', 'senha', 'passwordhash', 'token', 'authorization', 'secret'];

const currentLevel = LEVELS[config.log.level] ?? LEVELS.debug;

let fileStream = null;
if (config.log.toFile) {
  fs.mkdirSync(config.log.dir, { recursive: true });
  fileStream = fs.createWriteStream(path.join(config.log.dir, config.log.file), { flags: 'a' });
}

function maskSensitive(value, depth = 0) {
  if (value === null || typeof value !== 'object' || depth > 5) return value;
  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack };
  }
  if (Array.isArray(value)) return value.map((item) => maskSensitive(item, depth + 1));

  return Object.fromEntries(
    Object.entries(value).map(([key, val]) => [
      key,
      SENSITIVE_KEYS.includes(key.toLowerCase()) ? '***' : maskSensitive(val, depth + 1),
    ]),
  );
}

function write(level, layer, component, message, meta) {
  if (LEVELS[level] < currentLevel) return;

  const { requestId, userId } = requestContext.get();
  const parts = [
    new Date().toISOString(),
    `[${level.toUpperCase().padEnd(5)}]`,
    `[${layer}:${component}]`,
  ];
  if (requestId) parts.push(`[req:${requestId}]`);
  if (userId) parts.push(`[user:${userId}]`);
  parts.push(message);
  if (meta !== undefined) parts.push(JSON.stringify(maskSensitive(meta)));

  const line = parts.join(' ');

  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);

  if (fileStream) fileStream.write(`${line}\n`);
}

/**
 * Cria um logger vinculado a uma camada e a um componente.
 * @param {string} layer      Camada (SERVER, CONTROLLER, MIDDLEWARE, SERVICE, MODEL, REPOSITORY, DATABASE)
 * @param {string} component  Nome do componente dentro da camada (ex.: "PurchaseService")
 */
function createLogger(layer, component) {
  return {
    debug: (message, meta) => write('debug', layer, component, message, meta),
    info: (message, meta) => write('info', layer, component, message, meta),
    warn: (message, meta) => write('warn', layer, component, message, meta),
    error: (message, meta) => write('error', layer, component, message, meta),
  };
}

module.exports = { createLogger };
