# API de Compras

## Descrição

API REST em JavaScript (Node.js + Express) para controlar compras. Uma compra é uma lista de produtos, com suas quantidades, que o usuário paga para levar para casa.

A API oferece:

- cadastro e login de usuários com autenticação via **token JWT**;
- consulta ao catálogo de **produtos**;
- **realização de compras**, com validação de estoque, além da consulta do histórico de compras do usuário;
- documentação **Swagger** (OpenAPI 3);
- endpoint de **health check**;
- **logs** por camada, com ID de correlação por requisição.

Os dados ficam em um **banco de dados em memória**, então não é preciso instalar nenhum banco. Ao reiniciar a API, os dados voltam ao estado inicial (dados de teste).

### Arquitetura em camadas

```
src/
├── server.js            # Server: inicia o HTTP, carrega o seed, trata sinais e erros globais
├── app.js               # Server: monta o Express e acopla os controllers e middlewares
├── config/              # Configurações (porta, JWT, logs...) via variáveis de ambiente
├── controllers/         # Controllers: registram as rotas e os verbos HTTP e respondem às requisições
├── middlewares/         # Middlewares: log de requisições, autenticação JWT, tratamento de erros
├── services/            # Services: regras de negócio
├── models/              # Models: entidades (User, Product, Purchase) e suas validações
├── repositories/        # Repositories: acesso aos dados
├── database/            # Banco em memória e carga de dados de teste (seed)
└── utils/               # Logger, contexto da requisição, AppError, helpers
docs/
└── swagger.json         # Especificação OpenAPI 3
```

O fluxo de uma requisição é: **Middleware → Controller → Service → Model/Repository → Banco em memória**.

As rotas são registradas diretamente em cada controller, por exemplo `router.post('/purchases', authenticate, ...)` em `src/controllers/purchaseController.js`. O `app.js` só acopla os controllers na aplicação.

## Como instalar

Pré-requisito: **Node.js 18 ou superior** (testado com Node 26).

```bash
# 1. Instale as dependências
npm install

# 2. Inicie a API
npm start

# (opcional) modo desenvolvimento, que reinicia ao salvar arquivos
npm run dev
```

A API sobe em `http://localhost:3000`.

### Variáveis de ambiente (opcionais)

| Variável             | Padrão                                     | Descrição                                     |
|----------------------|--------------------------------------------|-----------------------------------------------|
| `PORT`               | `3000`                                     | Porta HTTP                                    |
| `JWT_SECRET`         | `compras-api-segredo-de-desenvolvimento`   | Segredo usado para assinar os tokens          |
| `JWT_EXPIRES_IN`     | `1h`                                       | Validade do token                             |
| `LOG_LEVEL`          | `debug`                                    | `debug`, `info`, `warn` ou `error`            |
| `LOG_TO_FILE`        | `true`                                     | `false` desativa a gravação em arquivo        |
| `LOG_DIR`            | `./logs`                                   | Pasta do arquivo de log                       |
| `LOG_FILE`           | `app.log`                                  | Nome do arquivo de log                        |
| `BCRYPT_SALT_ROUNDS` | `10`                                       | Custo do hash de senha                        |

Exemplo: `PORT=8080 LOG_LEVEL=info npm start`

## Endpoints

| Método | Rota               | Autenticação | Descrição                                     |
|--------|--------------------|:------------:|-----------------------------------------------|
| GET    | `/health`          | –            | Indica se a API está no ar e saudável         |
| POST   | `/auth/register`   | –            | Cadastro de usuário                           |
| POST   | `/auth/login`      | –            | Login; retorna o token JWT                    |
| GET    | `/products`        | –            | Lista os produtos                             |
| GET    | `/products/:id`    | –            | Detalha um produto                            |
| POST   | `/purchases`       | JWT          | Realiza uma compra                            |
| GET    | `/purchases`       | JWT          | Lista as compras do usuário autenticado       |
| GET    | `/purchases/:id`   | JWT          | Detalha uma compra do usuário autenticado     |
| GET    | `/api-docs`        | –            | Swagger UI                                    |
| GET    | `/api-docs.json`   | –            | Especificação OpenAPI em JSON                 |

Nas rotas que exigem JWT, envie o header `Authorization: Bearer <token>`.

### Exemplos

**Cadastro**

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Diego Alves","email":"diego@compras.com","password":"senha123"}'
```

**Login**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@compras.com","password":"senha123"}'
```

Resposta:

```json
{
  "token": "eyJhbGciOi...",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": { "id": 1, "name": "Ana Silva", "email": "ana@compras.com", "createdAt": "..." }
}
```

**Realizar compra**

```bash
curl -X POST http://localhost:3000/purchases \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2},{"productId":2,"quantity":1}],"paymentMethod":"PIX"}'
```

Formas de pagamento aceitas: `PIX`, `CREDIT_CARD`, `DEBIT_CARD` e `BOLETO`.

### Regras da compra

- `items` precisa ter ao menos um item. `productId` e `quantity` devem ser inteiros positivos.
- Itens repetidos com o mesmo `productId` são somados em um único item.
- A compra é **tudo ou nada**: se algum produto não existir (404) ou não tiver estoque suficiente (422), nada é gravado e nenhum estoque é alterado.
- Quando a compra é concluída, o estoque é baixado e cada item guarda o nome e o preço do produto naquele momento.
- Um usuário só enxerga as próprias compras. A compra de outro usuário retorna 404.

### Formato de erro

Todas as respostas de erro seguem o mesmo formato:

```json
{
  "error": {
    "message": "Estoque insuficiente para um ou mais produtos",
    "requestId": "87d89136-8bd3-4c99-bf7e-a663e6cd5e76",
    "details": { "outOfStock": [{ "productId": 7, "productName": "Papel Higiênico 12 rolos", "requested": 1, "available": 0 }] }
  }
}
```

`message` e `requestId` sempre vêm. `details` só aparece nos erros que têm algo a detalhar, e cada um tem um formato fixo, documentado no Swagger:

| Status | Quando ocorre                                               | `details`                                                                 |
|--------|-------------------------------------------------------------|---------------------------------------------------------------------------|
| 400    | Dados inválidos                                             | Lista de mensagens, uma por campo inválido (`ValidationError`)            |
| 400    | JSON malformado ou ID de rota inválido                      | Não vem (`Error`)                                                         |
| 401    | Token ausente, inválido ou expirado; credenciais incorretas | Não vem (`Error`)                                                         |
| 404    | Compra com produto inexistente (`POST /purchases`)          | `{ "missingProductIds": [...] }` (`MissingProductsError`)                 |
| 404    | Rota, produto ou compra não encontrados                     | Não vem (`Error`)                                                         |
| 409    | E-mail já cadastrado                                        | Não vem (`Error`)                                                         |
| 422    | Estoque insuficiente                                        | `{ "outOfStock": [{ productId, productName, requested, available }] }` (`OutOfStockError`) |
| 500    | Erro inesperado                                             | Não vem                                                                   |

## Dados de teste

Os dados abaixo são carregados automaticamente sempre que a API sobe.

### Usuários

Todos usam a senha **`senha123`**.

| ID | Nome        | E-mail              | Compras  |
|----|-------------|---------------------|----------|
| 1  | Ana Silva   | `ana@compras.com`   | 1 e 2    |
| 2  | Bruno Souza | `bruno@compras.com` | 3        |
| 3  | Carla Lima  | `carla@compras.com` | nenhuma  |

### Produtos

| ID | Nome                       | Preço (R$) | Estoque |
|----|----------------------------|-----------:|--------:|
| 1  | Arroz Tipo 1 5kg           | 27,90      | 100     |
| 2  | Feijão Carioca 1kg         | 8,49       | 150     |
| 3  | Café Torrado e Moído 500g  | 18,90      | 80      |
| 4  | Leite Integral 1L          | 5,29       | 200     |
| 5  | Azeite Extra Virgem 500ml  | 39,90      | 40      |
| 6  | Sabão em Pó 1,6kg          | 24,90      | 60      |
| 7  | Papel Higiênico 12 rolos   | 21,50      | **0**   |

O produto 7 está sem estoque de propósito, para testar o cenário de estoque insuficiente.

### Compras

| ID | Usuário | Itens                       | Pagamento     | Total (R$) |
|----|---------|-----------------------------|---------------|-----------:|
| 1  | Ana     | 2× Arroz, 6× Leite          | `PIX`         | 87,54      |
| 2  | Ana     | 1× Café                     | `CREDIT_CARD` | 18,90      |
| 3  | Bruno   | 1× Azeite, 3× Feijão        | `BOLETO`      | 65,37      |

## Testes automatizados

Testes de API com **Mocha** (escrita e execução), **Chai** (asserções), **Supertest** (requisições) e **Mochawesome** (relatório HTML). Cada teste envia uma requisição real à API e verifica o **status code**, o **Content-Type** e o **JSON Schema** da resposta contra o documentado em `docs/swagger.json`.

**Antes de rodar:** suba a API (`npm start`) e crie o `.env` na raiz a partir do modelo:

```bash
cp .env.example .env   # preencha a URL, as credenciais de cada usuário de teste e NEW_USER_PASSWORD
```

| Comando                  | O que executa                     |
|--------------------------|-----------------------------------|
| `npm test`               | Todos os testes                   |
| `npm run test:health`    | `GET /health`                     |
| `npm run test:auth`      | Cadastro e login                  |
| `npm run test:products`  | Produtos                          |
| `npm run test:purchases` | Compras                           |

O relatório HTML é gravado em `reports/relatorio-testes-api.html`, um arquivo único que abre offline.

```
test/
├── health/              # Testes de cada módulo (*.test.js)
├── auth/
├── products/
├── purchases/
├── fixtures/            # Dados dos testes em JSON (usuários de teste, corpos de requisição, IDs, falha simulada)
└── helpers/             # Funções reutilizáveis: env, cliente da API, app em processo, usuários, login, contrato, dados únicos
```

- Ambiente e credenciais ficam só no `.env` (ignorado pelo Git). O `.env.example` mostra as variáveis esperadas.
- **Casos por usuário de teste:** os usuários de `test/fixtures/users.json` (Ana, Bruno e Carla) são exercitados em todas as operações que dependem de quem faz a requisição: login, listagem de compras (a Carla valida a lista vazia), detalhe da própria compra (Ana e Bruno) e tentativa de ler a compra de outro usuário (404). As escritas e os status que não dependem do usuário usam só o primeiro usuário da lista, a Ana. As credenciais de cada um ficam no `.env`, em `<envPrefix>_EMAIL` e `<envPrefix>_PASSWORD`. Cada usuário faz login uma vez por execução.
- Os schemas não são duplicados: `test/helpers/contract.js` os lê do Swagger e resolve os `$ref`.
- O caso `GET /health` com status 503 (CT02) não pode ser provocado pela URL, porque o banco em memória não falha por requisição. Por isso o teste monta o app **em processo** com `createApp()` (`test/helpers/inProcessApp.js`), simula a falha de `database.stats()`, valida o contrato e restaura a função original. A API no ar não é tocada nem alterada. Os logs desse app em processo seguem `LOG_TO_FILE` e `LOG_LEVEL` do `.env` e não são gravados em `logs/app.log`.
- Cada execução **cria 1 usuário** (e-mail único) e **1 compra** da Ana, que baixa 1 unidade do estoque dos produtos 1 e 2. Reinicie a API para voltar aos dados iniciais.
- Requer Node.js 20.19 ou superior (o Chai 6 é distribuído só como ESM e é carregado com `require`).

## URLs importantes

| Recurso              | URL                                    |
|----------------------|----------------------------------------|
| API (base)           | http://localhost:3000                  |
| Health check         | http://localhost:3000/health           |
| Swagger UI           | http://localhost:3000/api-docs         |
| OpenAPI (JSON)       | http://localhost:3000/api-docs.json    |

No Swagger UI, faça login em `POST /auth/login`, clique em **Authorize** e cole o token (sem o prefixo `Bearer`).

## Logs

Os eventos internos são registrados no console e no arquivo `logs/app.log`, um por linha, identificados pela camada e pelo componente:

```
2026-12-01T20:00:00.000Z [WARN ] [SERVICE:PurchaseService] [req:87d89136-...] [user:1] Compra rejeitada: estoque insuficiente {"userId":1,"outOfStock":[...]}
```

- **Camadas:** `SERVER`, `MIDDLEWARE`, `CONTROLLER`, `SERVICE`, `MODEL`, `REPOSITORY`, `DATABASE`.
- **`req:`** é o ID da requisição. Ele também volta no header `X-Request-Id` e no campo `error.requestId` das respostas de erro. Para ver tudo o que aconteceu em uma chamada, use `grep <requestId> logs/app.log`.
- **`user:`** aparece nas linhas das rotas autenticadas.
- Campos sensíveis (`password`, `token`, `authorization`, `secret`...) são gravados como `***`.

## Notas finais

- **Banco em memória:** tudo o que for criado (usuários, compras, baixas de estoque) se perde ao reiniciar a API.
- **Segredo JWT:** o valor padrão serve apenas para desenvolvimento. Em qualquer outro ambiente, defina `JWT_SECRET`.
- **Testes automatizados:** ver [Testes automatizados](#testes-automatizados). Eles rodam contra a API no ar, na URL do `.env`. Para testes sem servidor, `src/app.js` exporta a função `createApp()`, que monta a aplicação sem abrir a porta HTTP, e `src/database/seed.js` exporta a função `seed()`, que reinicia o banco para o estado inicial.
- **Pagamento:** a forma de pagamento é registrada, mas nenhuma cobrança real é feita. Toda compra aceita fica com status `CONFIRMED`.
