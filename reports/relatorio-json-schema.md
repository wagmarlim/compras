# Relatório de conformidade de JSON Schema — API de Compras

_Verificação das respostas de cada operação × status code contra o Swagger_

## Cabeçalho

| | |
|---|---|
| **API** | API de Compras (API de Compras v1.0.0) |
| **URL** | `http://localhost:3000` |
| **Swagger** | `docs/swagger.json` — OpenAPI 3.0.3 |
| **Execução** | 03/12/2026, 23:54:01 (fuso America/Recife) · `2026-12-04T02:54:01.768Z` |
| **Validador** | Node.js v26.13.1 + ajv 8.20.0 (draft-07, strict: false, allErrors: true) + ajv-formats 3.0.1. Formatos OpenAPI tratados como permissivos: int32, int64, float, double, byte, binary, password. |

#### Configuração da execução

| Argumento | Valor | Origem |
|---|---|---|
| `--funcionalidade` | Compras | respondido (inferido de info.title) |
| `--swagger` | docs/swagger.json | respondido |
| `--url` | http://localhost:3000 | respondido (servers[0].url) |
| `--dados-banco` | Usuários, Produtos e Compras | respondido (inferido do README) |
| `--dados-teste` | README.md | respondido |
| `Relatórios` | reports/relatorio-json-schema.html e reports/relatorio-json-schema.md | fixo |

#### Preparação

- Login de ana@compras.com, bruno@compras.com, carla@compras.com (senha senha123, do README) para obter os tokens JWT; cada token é reaproveitado nos casos do seu usuário.
- Cadastro com e-mail único por timestamp, para a skill poder rodar várias vezes sem conflito.

#### Efeitos colaterais no banco

- Usuário criado: qa.schema.1796352841403@compras.com (senha senha123).
- Compra criada: id 6, de Ana Silva (1× Arroz e 1× Feijão, PIX); baixou 1 unidade do estoque dos produtos 1 e 2.

#### Usuários de teste

| Usuário | E-mail | Dados no arquivo de teste | Casos |
|---|---|---|---|
| Ana Silva | `ana@compras.com` | Compras 1 e 2 | [CT06](#ct06), [CT15](#ct15), [CT16](#ct16), [CT18](#ct18), [CT19](#ct19), [CT20](#ct20), [CT24](#ct24), [CT26](#ct26), [CT28](#ct28) |
| Bruno Souza | `bruno@compras.com` | Compra 3 | [CT07](#ct07), [CT21](#ct21), [CT25](#ct25), [CT29](#ct29) |
| Carla Lima | `carla@compras.com` | Nenhuma compra | [CT08](#ct08), [CT22](#ct22), [CT30](#ct30) |

## Resumo

| Total | 🟢 Passou | 🔴 Falhou | 🟠 Status divergente | ⚪ Não executado | 🔵 Não aplicável |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **30** | **29** | **0** | **0** | **1** | **0** |

| ID | Operação | Usuário | Cenário | Status esperado | Status recebido | Resultado |
|---|---|---|---|:---:|:---:|---|
| [CT01](#ct01) | `GET /health` | — | Health check com a API no ar. | 200 | 200 | 🟢 **PASSOU** |
| [CT02](#ct02) | `GET /health` | — | API com falha no banco de dados (dependência). | 503 | — | ⚪ **NÃO EXECUTADO** |
| [CT03](#ct03) | `POST /auth/register` | — | Cadastro de usuário novo com e-mail único (timestamp). | 201 | 201 | 🟢 **PASSOU** |
| [CT04](#ct04) | `POST /auth/register` | — | Cadastro com e-mail inválido e senha curta. | 400 | 400 | 🟢 **PASSOU** |
| [CT05](#ct05) | `POST /auth/register` | — | Cadastro com e-mail já existente (ana@compras.com, do README). | 409 | 409 | 🟢 **PASSOU** |
| [CT06](#ct06) | `POST /auth/login` | Ana Silva | Login de Ana Silva (ana@compras.com) com as credenciais do README. O token é reaproveitado nos casos seguintes desse usuário. | 200 | 200 | 🟢 **PASSOU** |
| [CT07](#ct07) | `POST /auth/login` | Bruno Souza | Login de Bruno Souza (bruno@compras.com) com as credenciais do README. O token é reaproveitado nos casos seguintes desse usuário. | 200 | 200 | 🟢 **PASSOU** |
| [CT08](#ct08) | `POST /auth/login` | Carla Lima | Login de Carla Lima (carla@compras.com) com as credenciais do README. O token é reaproveitado nos casos seguintes desse usuário. | 200 | 200 | 🟢 **PASSOU** |
| [CT09](#ct09) | `POST /auth/login` | — | Login de ana@compras.com sem o campo obrigatório "password". | 400 | 400 | 🟢 **PASSOU** |
| [CT10](#ct10) | `POST /auth/login` | — | Login de ana@compras.com com senha incorreta. | 401 | 401 | 🟢 **PASSOU** |
| [CT11](#ct11) | `GET /products` | — | Listagem de todos os produtos (rota pública). | 200 | 200 | 🟢 **PASSOU** |
| [CT12](#ct12) | `GET /products/{id}` | — | Detalhe do produto 1 (Arroz, README). | 200 | 200 | 🟢 **PASSOU** |
| [CT13](#ct13) | `GET /products/{id}` | — | ID de rota não numérico ("abc"). | 400 | 400 | 🟢 **PASSOU** |
| [CT14](#ct14) | `GET /products/{id}` | — | ID de produto inexistente (999999). | 404 | 404 | 🟢 **PASSOU** |
| [CT15](#ct15) | `POST /purchases` | Ana Silva | Compra válida de Ana Silva (ana@compras.com), primeiro usuário da lista (escrita só com ele): 1× produto 1 e 1× produto 2, PIX. | 201 | 201 | 🟢 **PASSOU** |
| [CT16](#ct16) | `POST /purchases` | Ana Silva | Ana Silva (ana@compras.com) envia compra com lista de itens vazia e forma de pagamento inválida. | 400 | 400 | 🟢 **PASSOU** |
| [CT17](#ct17) | `POST /purchases` | — | Compra sem o header Authorization. | 401 | 401 | 🟢 **PASSOU** |
| [CT18](#ct18) | `POST /purchases` | Ana Silva | Ana Silva (ana@compras.com) compra produto inexistente (999999). | 404 | 404 | 🟢 **PASSOU** |
| [CT19](#ct19) | `POST /purchases` | Ana Silva | Ana Silva (ana@compras.com) compra o produto 7 (estoque 0 no README): estoque insuficiente. | 422 | 422 | 🟢 **PASSOU** |
| [CT20](#ct20) | `GET /purchases` | Ana Silva | Listagem das compras de Ana Silva (ana@compras.com) (README: compras 1 e 2). | 200 | 200 | 🟢 **PASSOU** |
| [CT21](#ct21) | `GET /purchases` | Bruno Souza | Listagem das compras de Bruno Souza (bruno@compras.com) (README: compra 3). | 200 | 200 | 🟢 **PASSOU** |
| [CT22](#ct22) | `GET /purchases` | Carla Lima | Listagem das compras de Carla Lima (carla@compras.com), que não tem compras no README: valida a lista vazia (schema dos itens exercitado em CT20, CT21). | 200 | 200 | 🟢 **PASSOU** |
| [CT23](#ct23) | `GET /purchases` | — | Listagem com token inválido. | 401 | 401 | 🟢 **PASSOU** |
| [CT24](#ct24) | `GET /purchases/{id}` | Ana Silva | Ana Silva (ana@compras.com) detalha a própria compra 1 (README). Carla Lima (carla@compras.com) não tem compras no README: sem caso. | 200 | 200 | 🟢 **PASSOU** |
| [CT25](#ct25) | `GET /purchases/{id}` | Bruno Souza | Bruno Souza (bruno@compras.com) detalha a própria compra 3 (README). | 200 | 200 | 🟢 **PASSOU** |
| [CT26](#ct26) | `GET /purchases/{id}` | Ana Silva | Ana Silva (ana@compras.com) consulta ID de rota não numérico ("abc"). | 400 | 400 | 🟢 **PASSOU** |
| [CT27](#ct27) | `GET /purchases/{id}` | — | Detalhe da compra 1 sem o header Authorization. | 401 | 401 | 🟢 **PASSOU** |
| [CT28](#ct28) | `GET /purchases/{id}` | Ana Silva | Ana Silva (ana@compras.com) tenta ler a compra 3, que o README atribui a Bruno Souza. O README e o Swagger indicam 404 ("Compras de outros usuários retornam 404"). | 404 | 404 | 🟢 **PASSOU** |
| [CT29](#ct29) | `GET /purchases/{id}` | Bruno Souza | Bruno Souza (bruno@compras.com) tenta ler a compra 1, que o README atribui a Ana Silva. O README e o Swagger indicam 404 ("Compras de outros usuários retornam 404"). | 404 | 404 | 🟢 **PASSOU** |
| [CT30](#ct30) | `GET /purchases/{id}` | Carla Lima | Carla Lima (carla@compras.com) tenta ler a compra 1, que o README atribui a Ana Silva. O README e o Swagger indicam 404 ("Compras de outros usuários retornam 404"). | 404 | 404 | 🟢 **PASSOU** |

## Possíveis erros identificados

> **Nenhuma violação de JSON Schema** foi encontrada nas respostas recebidas. Os itens abaixo estão ordenados do mais grave ao menos grave.

| Gravidade | Tipo | Descrição | Casos |
|---|---|---|---|
| ⚪ **Informativa** | Resposta diferente do arquivo de dados de teste | A lista de Ana Silva traz 3 compra(s) que não estão no README (IDs 4, 5, 6): o README lista só 1 e 2. Provável causa: compras criadas pela API em execuções anteriores (testes automatizados e esta skill), já que o banco em memória só volta ao estado inicial quando a API reinicia. | [CT20](#ct20) |
| ⚪ **Informativa** | Caso não executado | O 503 só ocorre quando o banco em memória falha (database.stats() lança erro), o que não dá para provocar por requisição. Provocá-lo exigiria derrubar ou alterar a aplicação, o que as regras proíbem. (O teste automatizado CT02 do projeto cobre esse status simulando a falha em processo.) | [CT02](#ct02) |

## Detalhamento dos casos

> Tokens e o header `Authorization` aparecem truncados (`…[omitido]`). Senhas dos dados de teste podem aparecer nos corpos das requisições.

### CT01

`GET /health` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Health check com a API no ar.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /health HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "UP",
        "DOWN"
      ],
      "example": "UP"
    },
    "version": {
      "type": "string",
      "example": "1.0.0"
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer",
      "example": 42
    },
    "memory": {
      "type": "object",
      "properties": {
        "rssMB": {
          "type": "integer",
          "example": 60
        },
        "heapUsedMB": {
          "type": "integer",
          "example": 12
        }
      },
      "required": [
        "rssMB",
        "heapUsedMB"
      ],
      "additionalProperties": false
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "oneOf": [
            {
              "type": "object",
              "description": "Banco disponível",
              "required": [
                "status",
                "tables"
              ],
              "additionalProperties": false,
              "properties": {
                "status": {
                  "type": "string",
                  "enum": [
                    "UP"
                  ]
                },
                "tables": {
                  "type": "object",
                  "description": "Quantidade de registros por tabela",
                  "additionalProperties": {
                    "type": "integer"
                  },
                  "example": {
                    "users": 10,
                    "products": 25,
                    "purchases": 40
                  }
                }
              }
            },
            {
              "type": "object",
              "description": "Banco com falha",
              "required": [
                "status",
                "error"
              ],
              "additionalProperties": false,
              "properties": {
                "status": {
                  "type": "string",
                  "enum": [
                    "DOWN"
                  ]
                },
                "error": {
                  "type": "string",
                  "description": "Motivo da falha"
                }
              }
            }
          ]
        }
      },
      "required": [
        "database"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "status",
    "version",
    "timestamp",
    "uptimeSeconds",
    "memory",
    "checks"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "status": "UP",
  "version": "1.0.0",
  "timestamp": "2026-12-04T02:54:01.425Z",
  "uptimeSeconds": 1543,
  "memory": {
    "rssMB": 62,
    "heapUsedMB": 12
  },
  "checks": {
    "database": {
      "status": "UP",
      "tables": {
        "users": 5,
        "products": 7,
        "purchases": 5
      }
    }
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT02

`GET /health` · esperado 503 · recebido — · ⚪ **NÃO EXECUTADO**

**Usuário:** —

**Cenário:** API com falha no banco de dados (dependência).

Content-Type recebido: `—`

#### 1) Requisição enviada

```http
(requisição não enviada)
```

#### 2) JSON Schema esperado (status 503, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "UP",
        "DOWN"
      ],
      "example": "UP"
    },
    "version": {
      "type": "string",
      "example": "1.0.0"
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer",
      "example": 42
    },
    "memory": {
      "type": "object",
      "properties": {
        "rssMB": {
          "type": "integer",
          "example": 60
        },
        "heapUsedMB": {
          "type": "integer",
          "example": 12
        }
      },
      "required": [
        "rssMB",
        "heapUsedMB"
      ],
      "additionalProperties": false
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "oneOf": [
            {
              "type": "object",
              "description": "Banco disponível",
              "required": [
                "status",
                "tables"
              ],
              "additionalProperties": false,
              "properties": {
                "status": {
                  "type": "string",
                  "enum": [
                    "UP"
                  ]
                },
                "tables": {
                  "type": "object",
                  "description": "Quantidade de registros por tabela",
                  "additionalProperties": {
                    "type": "integer"
                  },
                  "example": {
                    "users": 10,
                    "products": 25,
                    "purchases": 40
                  }
                }
              }
            },
            {
              "type": "object",
              "description": "Banco com falha",
              "required": [
                "status",
                "error"
              ],
              "additionalProperties": false,
              "properties": {
                "status": {
                  "type": "string",
                  "enum": [
                    "DOWN"
                  ]
                },
                "error": {
                  "type": "string",
                  "description": "Motivo da falha"
                }
              }
            }
          ]
        }
      },
      "required": [
        "database"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "status",
    "version",
    "timestamp",
    "uptimeSeconds",
    "memory",
    "checks"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
(não executado)
```

#### 4) Possíveis erros

- ⚪ **Caso não executado:** O 503 só ocorre quando o banco em memória falha (database.stats() lança erro), o que não dá para provocar por requisição. Provocá-lo exigiria derrubar ou alterar a aplicação, o que as regras proíbem. (O teste automatizado CT02 do projeto cobre esse status simulando a falha em processo.)

[↑ voltar ao resumo](#resumo)

### CT03

`POST /auth/register` · esperado 201 · recebido 201 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Cadastro de usuário novo com e-mail único (timestamp).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/register HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "name": "QA Schema",
  "email": "qa.schema.1796352841403@compras.com",
  "password": "senha123"
}
```

#### 2) JSON Schema esperado (status 201, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Fulano de Tal"
    },
    "email": {
      "type": "string",
      "example": "fulano@exemplo.com"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  },
  "required": [
    "id",
    "name",
    "email",
    "createdAt"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "id": 6,
  "name": "QA Schema",
  "email": "qa.schema.1796352841403@compras.com",
  "createdAt": "2026-12-04T02:54:01.499Z"
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT04

`POST /auth/register` · esperado 400 · recebido 400 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Cadastro com e-mail inválido e senha curta.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/register HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "name": "QA",
  "email": "email-invalido",
  "password": "123"
}
```

#### 2) JSON Schema esperado (status 400, `$ref` resolvidos)

```json
{
  "oneOf": [
    {
      "type": "object",
      "description": "Erro de validação dos dados enviados (400): details lista as mensagens de cada campo inválido.",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId",
            "details"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            },
            "details": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              },
              "description": "Mensagens de validação, uma por problema encontrado"
            }
          }
        }
      }
    },
    {
      "type": "object",
      "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            }
          }
        }
      }
    }
  ]
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Dados de cadastro inválidos",
    "requestId": "27a201fa-360a-4ae3-9514-63c3565d4d02",
    "details": [
      "O campo \"email\" é obrigatório e deve ser um e-mail válido.",
      "O campo \"password\" é obrigatório e deve ter ao menos 6 caracteres."
    ]
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT05

`POST /auth/register` · esperado 409 · recebido 409 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Cadastro com e-mail já existente (ana@compras.com, do README).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/register HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "name": "Ana Duplicada",
  "email": "ana@compras.com",
  "password": "senha123"
}
```

#### 2) JSON Schema esperado (status 409, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Já existe um usuário cadastrado com este e-mail",
    "requestId": "d81d1e43-b713-4ff1-9a2d-a83de1abfc22"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT06

`POST /auth/login` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Login de Ana Silva (ana@compras.com) com as credenciais do README. O token é reaproveitado nos casos seguintes desse usuário.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/login HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "email": "ana@compras.com",
  "password": "senha123"
}
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string",
      "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Fulano de Tal"
        },
        "email": {
          "type": "string",
          "example": "fulano@exemplo.com"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      },
      "required": [
        "id",
        "name",
        "email",
        "createdAt"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "token",
    "tokenType",
    "expiresIn",
    "user"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "token": "eyJhbGciOiJI…[omitido]",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Ana Silva",
    "email": "ana@compras.com",
    "createdAt": "2026-12-04T02:28:18.183Z"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT07

`POST /auth/login` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Bruno Souza (bruno@compras.com)

**Cenário:** Login de Bruno Souza (bruno@compras.com) com as credenciais do README. O token é reaproveitado nos casos seguintes desse usuário.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/login HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "email": "bruno@compras.com",
  "password": "senha123"
}
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string",
      "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Fulano de Tal"
        },
        "email": {
          "type": "string",
          "example": "fulano@exemplo.com"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      },
      "required": [
        "id",
        "name",
        "email",
        "createdAt"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "token",
    "tokenType",
    "expiresIn",
    "user"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "token": "eyJhbGciOiJI…[omitido]",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 2,
    "name": "Bruno Souza",
    "email": "bruno@compras.com",
    "createdAt": "2026-12-04T02:28:18.183Z"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT08

`POST /auth/login` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Carla Lima (carla@compras.com)

**Cenário:** Login de Carla Lima (carla@compras.com) com as credenciais do README. O token é reaproveitado nos casos seguintes desse usuário.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/login HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "email": "carla@compras.com",
  "password": "senha123"
}
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string",
      "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Fulano de Tal"
        },
        "email": {
          "type": "string",
          "example": "fulano@exemplo.com"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      },
      "required": [
        "id",
        "name",
        "email",
        "createdAt"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "token",
    "tokenType",
    "expiresIn",
    "user"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "token": "eyJhbGciOiJI…[omitido]",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 3,
    "name": "Carla Lima",
    "email": "carla@compras.com",
    "createdAt": "2026-12-04T02:28:18.183Z"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT09

`POST /auth/login` · esperado 400 · recebido 400 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Login de ana@compras.com sem o campo obrigatório "password".

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/login HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "email": "ana@compras.com"
}
```

#### 2) JSON Schema esperado (status 400, `$ref` resolvidos)

```json
{
  "oneOf": [
    {
      "type": "object",
      "description": "Erro de validação dos dados enviados (400): details lista as mensagens de cada campo inválido.",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId",
            "details"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            },
            "details": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              },
              "description": "Mensagens de validação, uma por problema encontrado"
            }
          }
        }
      }
    },
    {
      "type": "object",
      "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            }
          }
        }
      }
    }
  ]
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Dados de login inválidos",
    "requestId": "02057737-2972-47ea-877c-fb4701acf02b",
    "details": [
      "O campo \"password\" é obrigatório."
    ]
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT10

`POST /auth/login` · esperado 401 · recebido 401 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Login de ana@compras.com com senha incorreta.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /auth/login HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "email": "ana@compras.com",
  "password": "senhaErrada"
}
```

#### 2) JSON Schema esperado (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "E-mail ou senha inválidos",
    "requestId": "f399c2d7-0d96-4aeb-9508-395084f95248"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT11

`GET /products` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Listagem de todos os produtos (rota pública).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /products HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "name": {
        "type": "string",
        "example": "Produto Exemplo"
      },
      "description": {
        "type": "string",
        "example": "Descrição do produto"
      },
      "price": {
        "type": "number",
        "format": "double",
        "example": 10.5
      },
      "stock": {
        "type": "integer",
        "example": 100
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    },
    "required": [
      "id",
      "name",
      "description",
      "price",
      "stock",
      "createdAt"
    ],
    "additionalProperties": false
  }
}
```

#### 3) JSON recebido no corpo

```json
[
  {
    "id": 1,
    "name": "Arroz Tipo 1 5kg",
    "description": "Arroz branco agulhinha, pacote de 5kg",
    "price": 27.9,
    "stock": 98,
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 2,
    "name": "Feijão Carioca 1kg",
    "description": "Feijão carioca tipo 1, pacote de 1kg",
    "price": 8.49,
    "stock": 148,
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 3,
    "name": "Café Torrado e Moído 500g",
    "description": "Café tradicional, embalagem a vácuo",
    "price": 18.9,
    "stock": 80,
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 4,
    "name": "Leite Integral 1L",
    "description": "Leite UHT integral, caixa de 1 litro",
    "price": 5.29,
    "stock": 200,
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 5,
    "name": "Azeite Extra Virgem 500ml",
    "description": "Azeite de oliva extra virgem, garrafa de vidro",
    "price": 39.9,
    "stock": 40,
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 6,
    "name": "Sabão em Pó 1,6kg",
    "description": "Sabão em pó para roupas brancas e coloridas",
    "price": 24.9,
    "stock": 60,
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 7,
    "name": "Papel Higiênico 12 rolos",
    "description": "Folha dupla, pacote com 12 rolos (sem estoque)",
    "price": 21.5,
    "stock": 0,
    "createdAt": "2026-12-04T02:28:18.183Z"
  }
]
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT12

`GET /products/{id}` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Detalhe do produto 1 (Arroz, README).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /products/1 HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Produto Exemplo"
    },
    "description": {
      "type": "string",
      "example": "Descrição do produto"
    },
    "price": {
      "type": "number",
      "format": "double",
      "example": 10.5
    },
    "stock": {
      "type": "integer",
      "example": 100
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  },
  "required": [
    "id",
    "name",
    "description",
    "price",
    "stock",
    "createdAt"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "id": 1,
  "name": "Arroz Tipo 1 5kg",
  "description": "Arroz branco agulhinha, pacote de 5kg",
  "price": 27.9,
  "stock": 98,
  "createdAt": "2026-12-04T02:28:18.183Z"
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT13

`GET /products/{id}` · esperado 400 · recebido 400 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** ID de rota não numérico ("abc").

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /products/abc HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### 2) JSON Schema esperado (status 400, `$ref` resolvidos)

```json
{
  "oneOf": [
    {
      "type": "object",
      "description": "Erro de validação dos dados enviados (400): details lista as mensagens de cada campo inválido.",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId",
            "details"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            },
            "details": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              },
              "description": "Mensagens de validação, uma por problema encontrado"
            }
          }
        }
      }
    },
    {
      "type": "object",
      "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            }
          }
        }
      }
    }
  ]
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "O parâmetro \"id\" deve ser um inteiro positivo",
    "requestId": "a43959bf-425d-433f-93e1-b23973a63ccc"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT14

`GET /products/{id}` · esperado 404 · recebido 404 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** ID de produto inexistente (999999).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /products/999999 HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### 2) JSON Schema esperado (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Produto 999999 não encontrado",
    "requestId": "9283bc89-1031-4528-ac0c-821d49ed6cb0"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT15

`POST /purchases` · esperado 201 · recebido 201 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Compra válida de Ana Silva (ana@compras.com), primeiro usuário da lista (escrita só com ele): 1× produto 1 e 1× produto 2, PIX.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    },
    {
      "productId": 2,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

#### 2) JSON Schema esperado (status 201, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "productName": {
            "type": "string",
            "example": "Produto Exemplo"
          },
          "unitPrice": {
            "type": "number",
            "format": "double",
            "example": 10.5
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "format": "double",
            "example": 21
          }
        },
        "required": [
          "productId",
          "productName",
          "unitPrice",
          "quantity",
          "subtotal"
        ],
        "additionalProperties": false
      }
    },
    "total": {
      "type": "number",
      "format": "double",
      "example": 21
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "PIX",
        "CREDIT_CARD",
        "DEBIT_CARD",
        "BOLETO"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "CONFIRMED"
      ],
      "example": "CONFIRMED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  },
  "required": [
    "id",
    "userId",
    "items",
    "total",
    "paymentMethod",
    "status",
    "createdAt"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "id": 6,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Tipo 1 5kg",
      "unitPrice": 27.9,
      "quantity": 1,
      "subtotal": 27.9
    },
    {
      "productId": 2,
      "productName": "Feijão Carioca 1kg",
      "unitPrice": 8.49,
      "quantity": 1,
      "subtotal": 8.49
    }
  ],
  "total": 36.39,
  "paymentMethod": "PIX",
  "status": "CONFIRMED",
  "createdAt": "2026-12-04T02:54:01.743Z"
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT16

`POST /purchases` · esperado 400 · recebido 400 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Ana Silva (ana@compras.com) envia compra com lista de itens vazia e forma de pagamento inválida.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
Content-Type: application/json

{
  "items": [],
  "paymentMethod": "DINHEIRO"
}
```

#### 2) JSON Schema esperado (status 400, `$ref` resolvidos)

```json
{
  "oneOf": [
    {
      "type": "object",
      "description": "Erro de validação dos dados enviados (400): details lista as mensagens de cada campo inválido.",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId",
            "details"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            },
            "details": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              },
              "description": "Mensagens de validação, uma por problema encontrado"
            }
          }
        }
      }
    },
    {
      "type": "object",
      "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            }
          }
        }
      }
    }
  ]
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Dados da compra inválidos",
    "requestId": "fe143795-4731-429a-b0f7-270c63780076",
    "details": [
      "O campo \"items\" é obrigatório e deve ser uma lista com ao menos um item.",
      "O campo \"paymentMethod\" é obrigatório e deve ser um de: PIX, CREDIT_CARD, DEBIT_CARD, BOLETO."
    ]
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT17

`POST /purchases` · esperado 401 · recebido 401 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Compra sem o header Authorization.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

#### 2) JSON Schema esperado (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Token de autenticação não informado",
    "requestId": "16807cdc-6290-4bb2-bdbd-90301ff83b46"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT18

`POST /purchases` · esperado 404 · recebido 404 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Ana Silva (ana@compras.com) compra produto inexistente (999999).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
Content-Type: application/json

{
  "items": [
    {
      "productId": 999999,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

#### 2) JSON Schema esperado (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Compra com produtos inexistentes (404): details lista os IDs não encontrados.",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId",
        "details"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        },
        "details": {
          "type": "object",
          "required": [
            "missingProductIds"
          ],
          "additionalProperties": false,
          "properties": {
            "missingProductIds": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "integer"
              }
            }
          }
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Um ou mais produtos não foram encontrados",
    "requestId": "c261ffed-27a3-470e-9d99-e029a0a83efc",
    "details": {
      "missingProductIds": [
        999999
      ]
    }
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT19

`POST /purchases` · esperado 422 · recebido 422 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Ana Silva (ana@compras.com) compra o produto 7 (estoque 0 no README): estoque insuficiente.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
POST /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
Content-Type: application/json

{
  "items": [
    {
      "productId": 7,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

#### 2) JSON Schema esperado (status 422, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Compra com estoque insuficiente (422): details lista os produtos sem estoque suficiente.",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId",
        "details"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        },
        "details": {
          "type": "object",
          "required": [
            "outOfStock"
          ],
          "additionalProperties": false,
          "properties": {
            "outOfStock": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "required": [
                  "productId",
                  "productName",
                  "requested",
                  "available"
                ],
                "additionalProperties": false,
                "properties": {
                  "productId": {
                    "type": "integer"
                  },
                  "productName": {
                    "type": "string"
                  },
                  "requested": {
                    "type": "integer"
                  },
                  "available": {
                    "type": "integer"
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Estoque insuficiente para um ou mais produtos",
    "requestId": "1265d728-59f1-4241-9040-af22799045aa",
    "details": {
      "outOfStock": [
        {
          "productId": 7,
          "productName": "Papel Higiênico 12 rolos",
          "requested": 1,
          "available": 0
        }
      ]
    }
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT20

`GET /purchases` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Listagem das compras de Ana Silva (ana@compras.com) (README: compras 1 e 2).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "userId": {
        "type": "integer",
        "example": 1
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer",
              "example": 1
            },
            "productName": {
              "type": "string",
              "example": "Produto Exemplo"
            },
            "unitPrice": {
              "type": "number",
              "format": "double",
              "example": 10.5
            },
            "quantity": {
              "type": "integer",
              "example": 2
            },
            "subtotal": {
              "type": "number",
              "format": "double",
              "example": 21
            }
          },
          "required": [
            "productId",
            "productName",
            "unitPrice",
            "quantity",
            "subtotal"
          ],
          "additionalProperties": false
        }
      },
      "total": {
        "type": "number",
        "format": "double",
        "example": 21
      },
      "paymentMethod": {
        "type": "string",
        "enum": [
          "PIX",
          "CREDIT_CARD",
          "DEBIT_CARD",
          "BOLETO"
        ]
      },
      "status": {
        "type": "string",
        "enum": [
          "CONFIRMED"
        ],
        "example": "CONFIRMED"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    },
    "required": [
      "id",
      "userId",
      "items",
      "total",
      "paymentMethod",
      "status",
      "createdAt"
    ],
    "additionalProperties": false
  }
}
```

#### 3) JSON recebido no corpo

```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Tipo 1 5kg",
        "unitPrice": 27.9,
        "quantity": 2,
        "subtotal": 55.8
      },
      {
        "productId": 4,
        "productName": "Leite Integral 1L",
        "unitPrice": 5.29,
        "quantity": 6,
        "subtotal": 31.74
      }
    ],
    "total": 87.54,
    "paymentMethod": "PIX",
    "status": "CONFIRMED",
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 3,
        "productName": "Café Torrado e Moído 500g",
        "unitPrice": 18.9,
        "quantity": 1,
        "subtotal": 18.9
      }
    ],
    "total": 18.9,
    "paymentMethod": "CREDIT_CARD",
    "status": "CONFIRMED",
    "createdAt": "2026-12-04T02:28:18.183Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Tipo 1 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      },
      {
        "productId": 2,
        "productName": "Feijão Carioca 1kg",
        "unitPrice": 8.49,
        "quantity": 1,
        "subtotal": 8.49
      }
    ],
    "total": 36.39,
    "paymentMethod": "PIX",
    "status": "CONFIRMED",
    "createdAt": "2026-12-04T02:34:10.386Z"
  },
  {
    "id": 5,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Tipo 1 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      },
      {
        "productId": 2,
        "productName": "Feijão Carioca 1kg",
        "unitPrice": 8.49,
        "quantity": 1,
        "subtotal": 8.49
      }
    ],
    "total": 36.39,
    "paymentMethod": "PIX",
    "status": "CONFIRMED",
    "createdAt": "2026-12-04T02:47:58.851Z"
  },
  {
    "id": 6,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Tipo 1 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      },
      {
        "productId": 2,
        "productName": "Feijão Carioca 1kg",
        "unitPrice": 8.49,
        "quantity": 1,
        "subtotal": 8.49
      }
    ],
    "total": 36.39,
    "paymentMethod": "PIX",
    "status": "CONFIRMED",
    "createdAt": "2026-12-04T02:54:01.743Z"
  }
]
```

#### 4) Possíveis erros

- ⚪ **Resposta diferente do arquivo de dados de teste:** A lista de Ana Silva traz 3 compra(s) que não estão no README (IDs 4, 5, 6): o README lista só 1 e 2. Provável causa: compras criadas pela API em execuções anteriores (testes automatizados e esta skill), já que o banco em memória só volta ao estado inicial quando a API reinicia.

[↑ voltar ao resumo](#resumo)

### CT21

`GET /purchases` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Bruno Souza (bruno@compras.com)

**Cenário:** Listagem das compras de Bruno Souza (bruno@compras.com) (README: compra 3).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "userId": {
        "type": "integer",
        "example": 1
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer",
              "example": 1
            },
            "productName": {
              "type": "string",
              "example": "Produto Exemplo"
            },
            "unitPrice": {
              "type": "number",
              "format": "double",
              "example": 10.5
            },
            "quantity": {
              "type": "integer",
              "example": 2
            },
            "subtotal": {
              "type": "number",
              "format": "double",
              "example": 21
            }
          },
          "required": [
            "productId",
            "productName",
            "unitPrice",
            "quantity",
            "subtotal"
          ],
          "additionalProperties": false
        }
      },
      "total": {
        "type": "number",
        "format": "double",
        "example": 21
      },
      "paymentMethod": {
        "type": "string",
        "enum": [
          "PIX",
          "CREDIT_CARD",
          "DEBIT_CARD",
          "BOLETO"
        ]
      },
      "status": {
        "type": "string",
        "enum": [
          "CONFIRMED"
        ],
        "example": "CONFIRMED"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    },
    "required": [
      "id",
      "userId",
      "items",
      "total",
      "paymentMethod",
      "status",
      "createdAt"
    ],
    "additionalProperties": false
  }
}
```

#### 3) JSON recebido no corpo

```json
[
  {
    "id": 3,
    "userId": 2,
    "items": [
      {
        "productId": 5,
        "productName": "Azeite Extra Virgem 500ml",
        "unitPrice": 39.9,
        "quantity": 1,
        "subtotal": 39.9
      },
      {
        "productId": 2,
        "productName": "Feijão Carioca 1kg",
        "unitPrice": 8.49,
        "quantity": 3,
        "subtotal": 25.47
      }
    ],
    "total": 65.37,
    "paymentMethod": "BOLETO",
    "status": "CONFIRMED",
    "createdAt": "2026-12-04T02:28:18.183Z"
  }
]
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT22

`GET /purchases` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Carla Lima (carla@compras.com)

**Cenário:** Listagem das compras de Carla Lima (carla@compras.com), que não tem compras no README: valida a lista vazia (schema dos itens exercitado em CT20, CT21).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "userId": {
        "type": "integer",
        "example": 1
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer",
              "example": 1
            },
            "productName": {
              "type": "string",
              "example": "Produto Exemplo"
            },
            "unitPrice": {
              "type": "number",
              "format": "double",
              "example": 10.5
            },
            "quantity": {
              "type": "integer",
              "example": 2
            },
            "subtotal": {
              "type": "number",
              "format": "double",
              "example": 21
            }
          },
          "required": [
            "productId",
            "productName",
            "unitPrice",
            "quantity",
            "subtotal"
          ],
          "additionalProperties": false
        }
      },
      "total": {
        "type": "number",
        "format": "double",
        "example": 21
      },
      "paymentMethod": {
        "type": "string",
        "enum": [
          "PIX",
          "CREDIT_CARD",
          "DEBIT_CARD",
          "BOLETO"
        ]
      },
      "status": {
        "type": "string",
        "enum": [
          "CONFIRMED"
        ],
        "example": "CONFIRMED"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    },
    "required": [
      "id",
      "userId",
      "items",
      "total",
      "paymentMethod",
      "status",
      "createdAt"
    ],
    "additionalProperties": false
  }
}
```

#### 3) JSON recebido no corpo

```json
[]
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT23

`GET /purchases` · esperado 401 · recebido 401 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Listagem com token inválido.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer token-invali…[omitido]
```

#### 2) JSON Schema esperado (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Token inválido",
    "requestId": "451583cb-7988-4150-ba58-5f9b79cfe223"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT24

`GET /purchases/{id}` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Ana Silva (ana@compras.com) detalha a própria compra 1 (README). Carla Lima (carla@compras.com) não tem compras no README: sem caso.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/1 HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "productName": {
            "type": "string",
            "example": "Produto Exemplo"
          },
          "unitPrice": {
            "type": "number",
            "format": "double",
            "example": 10.5
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "format": "double",
            "example": 21
          }
        },
        "required": [
          "productId",
          "productName",
          "unitPrice",
          "quantity",
          "subtotal"
        ],
        "additionalProperties": false
      }
    },
    "total": {
      "type": "number",
      "format": "double",
      "example": 21
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "PIX",
        "CREDIT_CARD",
        "DEBIT_CARD",
        "BOLETO"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "CONFIRMED"
      ],
      "example": "CONFIRMED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  },
  "required": [
    "id",
    "userId",
    "items",
    "total",
    "paymentMethod",
    "status",
    "createdAt"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Tipo 1 5kg",
      "unitPrice": 27.9,
      "quantity": 2,
      "subtotal": 55.8
    },
    {
      "productId": 4,
      "productName": "Leite Integral 1L",
      "unitPrice": 5.29,
      "quantity": 6,
      "subtotal": 31.74
    }
  ],
  "total": 87.54,
  "paymentMethod": "PIX",
  "status": "CONFIRMED",
  "createdAt": "2026-12-04T02:28:18.183Z"
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT25

`GET /purchases/{id}` · esperado 200 · recebido 200 · 🟢 **PASSOU**

**Usuário:** Bruno Souza (bruno@compras.com)

**Cenário:** Bruno Souza (bruno@compras.com) detalha a própria compra 3 (README).

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/3 HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "productName": {
            "type": "string",
            "example": "Produto Exemplo"
          },
          "unitPrice": {
            "type": "number",
            "format": "double",
            "example": 10.5
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "format": "double",
            "example": 21
          }
        },
        "required": [
          "productId",
          "productName",
          "unitPrice",
          "quantity",
          "subtotal"
        ],
        "additionalProperties": false
      }
    },
    "total": {
      "type": "number",
      "format": "double",
      "example": 21
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "PIX",
        "CREDIT_CARD",
        "DEBIT_CARD",
        "BOLETO"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "CONFIRMED"
      ],
      "example": "CONFIRMED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  },
  "required": [
    "id",
    "userId",
    "items",
    "total",
    "paymentMethod",
    "status",
    "createdAt"
  ],
  "additionalProperties": false
}
```

#### 3) JSON recebido no corpo

```json
{
  "id": 3,
  "userId": 2,
  "items": [
    {
      "productId": 5,
      "productName": "Azeite Extra Virgem 500ml",
      "unitPrice": 39.9,
      "quantity": 1,
      "subtotal": 39.9
    },
    {
      "productId": 2,
      "productName": "Feijão Carioca 1kg",
      "unitPrice": 8.49,
      "quantity": 3,
      "subtotal": 25.47
    }
  ],
  "total": 65.37,
  "paymentMethod": "BOLETO",
  "status": "CONFIRMED",
  "createdAt": "2026-12-04T02:28:18.183Z"
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT26

`GET /purchases/{id}` · esperado 400 · recebido 400 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Ana Silva (ana@compras.com) consulta ID de rota não numérico ("abc").

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/abc HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 400, `$ref` resolvidos)

```json
{
  "oneOf": [
    {
      "type": "object",
      "description": "Erro de validação dos dados enviados (400): details lista as mensagens de cada campo inválido.",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId",
            "details"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            },
            "details": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "string"
              },
              "description": "Mensagens de validação, uma por problema encontrado"
            }
          }
        }
      }
    },
    {
      "type": "object",
      "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
      "required": [
        "error"
      ],
      "additionalProperties": false,
      "properties": {
        "error": {
          "type": "object",
          "required": [
            "message",
            "requestId"
          ],
          "additionalProperties": false,
          "properties": {
            "message": {
              "type": "string"
            },
            "requestId": {
              "type": "string",
              "description": "ID da requisição; procure por ele em logs/app.log"
            }
          }
        }
      }
    }
  ]
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "O parâmetro \"id\" deve ser um inteiro positivo",
    "requestId": "15ce747d-ded7-4894-95cc-c52fc890b46b"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT27

`GET /purchases/{id}` · esperado 401 · recebido 401 · 🟢 **PASSOU**

**Usuário:** —

**Cenário:** Detalhe da compra 1 sem o header Authorization.

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/1 HTTP/1.1
Host: localhost:3000
Accept: application/json
```

#### 2) JSON Schema esperado (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Token de autenticação não informado",
    "requestId": "a54dc8db-1f1a-4c2f-afda-7cc94d0668ca"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT28

`GET /purchases/{id}` · esperado 404 · recebido 404 · 🟢 **PASSOU**

**Usuário:** Ana Silva (ana@compras.com)

**Cenário:** Ana Silva (ana@compras.com) tenta ler a compra 3, que o README atribui a Bruno Souza. O README e o Swagger indicam 404 ("Compras de outros usuários retornam 404").

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/3 HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Compra 3 não encontrada",
    "requestId": "472aa99a-cdf5-4618-afa0-5a2b96e0c84a"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT29

`GET /purchases/{id}` · esperado 404 · recebido 404 · 🟢 **PASSOU**

**Usuário:** Bruno Souza (bruno@compras.com)

**Cenário:** Bruno Souza (bruno@compras.com) tenta ler a compra 1, que o README atribui a Ana Silva. O README e o Swagger indicam 404 ("Compras de outros usuários retornam 404").

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/1 HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Compra 1 não encontrada",
    "requestId": "6b742f7c-069e-4033-9e81-252fe93a4e18"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)

### CT30

`GET /purchases/{id}` · esperado 404 · recebido 404 · 🟢 **PASSOU**

**Usuário:** Carla Lima (carla@compras.com)

**Cenário:** Carla Lima (carla@compras.com) tenta ler a compra 1, que o README atribui a Ana Silva. O README e o Swagger indicam 404 ("Compras de outros usuários retornam 404").

Content-Type recebido: `application/json; charset=utf-8`

#### 1) Requisição enviada

```http
GET /purchases/1 HTTP/1.1
Host: localhost:3000
Accept: application/json
Authorization: Bearer eyJhbGciOiJI…[omitido]
```

#### 2) JSON Schema esperado (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "description": "Erro sem detalhes adicionais (401, 404 de recurso ou rota, 409 e 400 de JSON malformado ou ID de rota inválido).",
  "required": [
    "error"
  ],
  "additionalProperties": false,
  "properties": {
    "error": {
      "type": "object",
      "required": [
        "message",
        "requestId"
      ],
      "additionalProperties": false,
      "properties": {
        "message": {
          "type": "string"
        },
        "requestId": {
          "type": "string",
          "description": "ID da requisição; procure por ele em logs/app.log"
        }
      }
    }
  }
}
```

#### 3) JSON recebido no corpo

```json
{
  "error": {
    "message": "Compra 1 não encontrada",
    "requestId": "fec487bd-eb4b-4af0-92e1-eedadff407d2"
  }
}
```

#### 4) Possíveis erros

🟢 Nenhum.

[↑ voltar ao resumo](#resumo)
