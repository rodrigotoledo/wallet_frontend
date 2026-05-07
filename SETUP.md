# Wallet Frontend - Setup & Development

Frontend React + Vite + Tailwind para a API de carteira digital com suporte a idempotência.

## Features

✅ **Login/Logout** com JWT  
✅ **Depositar/Sacar** com proteção contra double-click  
✅ **Idempotência** - Requisições com chave de idempotência  
✅ **Histórico de Transações** local  
✅ **UI Responsiva** com Tailwind CSS  

## Setup

### Variáveis de Ambiente

Crie um arquivo `.env.local`:

```bash
cp .env.example .env.local
```

Edite conforme necessário (padrão é `http://localhost:3000`):

```
VITE_API_URL=http://localhost:3000
```

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

A app roda em `http://localhost:5173`

### Build

```bash
npm run build
```

## Arquitetura

```
src/
├── components/      # Componentes React (Login, Wallet)
├── hooks/          # Custom hooks (useIdempotent, useDoubleClickProtection)
├── context/        # Auth context
├── services/       # API client
└── utils/          # Utilidades
```

## Como Funciona Idempotência

1. **Cliente** gera um `idempotencyKey` único para cada requisição
2. **Serviço API** armazena o resultado associado à chave
3. **Duplicação**: Se a mesma chave for enviada, retorna o resultado anterior

**Hook `useIdempotent`**:
- `executeWithIdempotency(fn, key)` - Executa função com cache de idempotência
- `generateKey()` - Gera chave única (`timestamp + random`)

## Como Funciona Double-Click Protection

1. **Estado**: Flag `isLoading` enquanto requisição está em progresso
2. **UI**: Botão desabilitado durante o carregamento
3. **Timeout**: Reseta após timeout configurável (padrão 1s)

**Hook `useDoubleClickProtection`**:
- `execute(fn)` - Executa função com proteção
- `isLoading` - Flag de carregamento
- Impede cliques enquanto requisição está pendente

## API Endpoints

### Auth
- `POST /session` - Login
- `DELETE /session` - Logout

### Transações
- `POST /api/v1/deposits` - Depositar (com `Idempotency-Key`)
- `POST /api/v1/withdrawals` - Sacar (com `Idempotency-Key`)
- `POST /api/v1/batch_deposits` - Depósitos em lote

Header obrigatório: `Idempotency-Key: <unique-key>`

## Testing Idempotency

1. Abra DevTools (F12) → Network
2. Faça um depósito e veja a requisição
3. Copie o `idempotencyKey` do histórico
4. Teste enviando a mesma requisição duas vezes
5. Resultado deve ser idêntico na segunda vez
