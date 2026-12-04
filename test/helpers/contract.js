/**
 * Validação de contrato: confere status code, Content-Type e JSON Schema da resposta
 * contra o que está documentado no Swagger (docs/swagger.json).
 *
 * Os schemas são lidos do próprio Swagger, que é a fonte única do contrato: os testes
 * acompanham qualquer mudança na documentação sem duplicar schemas.
 */
const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { expect } = require('chai');

const SWAGGER_PATH = path.resolve(__dirname, '..', '..', 'docs', 'swagger.json');
const spec = JSON.parse(fs.readFileSync(SWAGGER_PATH, 'utf8'));

// Palavras-chave do OpenAPI 3.0 que não são de validação
const NON_VALIDATION = ['example', 'xml', 'discriminator', 'externalDocs', 'deprecated', 'readOnly', 'writeOnly'];
// Formatos próprios do OpenAPI, aceitos sem validação extra
const OPENAPI_FORMATS = ['int32', 'int64', 'float', 'double', 'byte', 'binary', 'password'];

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
OPENAPI_FORMATS.forEach((format) => ajv.addFormat(format, true));

/** Resolve todos os $ref internos (#/components/...). */
function deref(node, seen = []) {
  if (Array.isArray(node)) return node.map((item) => deref(item, seen));
  if (!node || typeof node !== 'object') return node;
  if (node.$ref) {
    if (seen.includes(node.$ref)) throw new Error(`Referência circular no Swagger: ${node.$ref}`);
    const target = node.$ref.replace(/^#\//, '').split('/').reduce((obj, key) => obj[key], spec);
    return deref(target, [...seen, node.$ref]);
  }
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, deref(value, seen)]));
}

/** Converte um schema OpenAPI 3.0 em JSON Schema (nullable e palavras-chave de documentação). */
function toJsonSchema(schema) {
  if (Array.isArray(schema)) return schema.map(toJsonSchema);
  if (!schema || typeof schema !== 'object') return schema;
  const out = {};
  for (const [key, value] of Object.entries(schema)) {
    if (NON_VALIDATION.includes(key) || key === 'nullable') continue;
    out[key] = key === 'properties'
      ? Object.fromEntries(Object.entries(value).map(([prop, sub]) => [prop, toJsonSchema(sub)]))
      : toJsonSchema(value);
  }
  if (schema.nullable === true && out.type) {
    out.type = [].concat(out.type, 'null');
  }
  return out;
}

/** Resposta documentada no Swagger para "VERBO /rota" e status. */
function documentedResponse(operation, status) {
  const [method, route] = operation.split(' ');
  const op = spec.paths[route] && spec.paths[route][method.toLowerCase()];
  if (!op) throw new Error(`Operação não documentada no Swagger: ${operation}`);
  const response = op.responses[String(status)];
  if (!response) throw new Error(`Status ${status} não documentado no Swagger para ${operation}`);
  return deref(response);
}

const validators = new Map();
function validatorFor(operation, status) {
  const key = `${operation} ${status}`;
  if (!validators.has(key)) {
    const content = documentedResponse(operation, status).content || {};
    const schema = content['application/json'] && content['application/json'].schema;
    validators.set(key, schema ? ajv.compile(toJsonSchema(schema)) : null);
  }
  return validators.get(key);
}

/**
 * Asserções de contrato para uma resposta do Supertest.
 * @param {object} res       resposta do Supertest
 * @param {string} operation ex.: 'POST /purchases' (rota como no Swagger, ex.: '/products/{id}')
 * @param {number} status    status code esperado
 */
function expectContract(res, operation, status) {
  const body = JSON.stringify(res.body);

  expect(res.status, `${operation}: status inesperado. Corpo: ${body}`).to.equal(status);

  const response = documentedResponse(operation, status);
  const mediaTypes = Object.keys(response.content || {});
  if (mediaTypes.length) {
    const received = String(res.headers['content-type'] || '').split(';')[0].trim();
    expect(mediaTypes, `${operation} ${status}: Content-Type "${received}" não documentado`).to.include(received);
  }

  const validate = validatorFor(operation, status);
  if (!validate) {
    expect(res.text || '', `${operation} ${status}: resposta sem schema deveria vir sem corpo`).to.be.empty;
    return;
  }
  const valid = validate(res.body);
  const errors = valid ? '' : ajv.errorsText(validate.errors, { separator: '\n  - ', dataVar: '$' });
  expect(valid, `${operation} ${status}: corpo fora do JSON Schema:\n  - ${errors}\nCorpo: ${body}`).to.be.true;
}

module.exports = { expectContract };
