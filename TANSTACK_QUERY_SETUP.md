# TanStack Query + React Query Mutations - Setup

Como usar TanStack Query com **mutations** para depositar/sacar na carteira.

## Instalação

```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
```

## Configuração

### 1. QueryProvider

```jsx
// src/context/QueryProvider.jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutos
    },
    mutations: {
      retry: 1,
    },
  },
});

export function QueryProvider({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### 2. Setup no main.jsx

```jsx
// src/main.jsx
import { QueryProvider } from './context/QueryProvider';
import { AuthProvider } from './context/AuthContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </QueryProvider>
  </StrictMode>,
);
```

## Hooks de Mutations

### useDepositMutation

```jsx
// src/hooks/useDepositMutation.js
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useIdempotent } from './useIdempotent';

export function useDepositMutation() {
  const queryClient = useQueryClient();
  const { generateKey } = useIdempotent();

  return useMutation({
    mutationFn: async (amount) => {
      const idempotencyKey = generateKey();
      return api.deposit(amount, idempotencyKey);
    },
    onSuccess: () => {
      // Invalidar queries após sucesso
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
```

### useWithdrawalMutation

Igual ao deposit, mas chama `api.withdrawal()`.

### useTransactions (Query)

```jsx
// src/hooks/useTransactions.js
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      // Quando o backend tiver endpoint de list
      return api.getTransactions();
    },
  });
}
```

## Usando no Componente

```jsx
// src/components/Wallet.jsx
import { useDepositMutation } from '../hooks/useDepositMutation';
import { useTransactions } from '../hooks/useTransactions';

export function Wallet() {
  const depositMutation = useDepositMutation();
  const { data: transactions = [] } = useTransactions();

  const handleDeposit = async () => {
    try {
      const result = await depositMutation.mutateAsync(100.00);
      console.log('Deposited:', result);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      {/* isLoading vem da mutation */}
      <button
        onClick={handleDeposit}
        disabled={depositMutation.isPending}
      >
        {depositMutation.isPending ? 'Processando...' : 'Depositar'}
      </button>

      {/* Erro da mutation */}
      {depositMutation.error && (
        <div className="error">{depositMutation.error.message}</div>
      )}

      {/* Sucesso */}
      {depositMutation.isSuccess && (
        <div className="success">Depósito realizado!</div>
      )}

      {/* Lista de transações */}
      {transactions.map(tx => (
        <div key={tx.id}>{tx.amount}</div>
      ))}
    </div>
  );
}
```

## Estados da Mutation

```jsx
const mutation = useDepositMutation();

// Estados disponíveis:
mutation.isPending      // bool - Requisição em progresso
mutation.isSuccess      // bool - Sucesso
mutation.isError        // bool - Erro
mutation.error          // Error object
mutation.data           // Resposta da API

// Métodos:
mutation.mutate(100)           // Fire and forget
mutation.mutateAsync(100)      // async/await
mutation.reset()               // Reset state
```

## Com Idempotência

A idempotência é automática! Cada mutation chama:

```jsx
const idempotencyKey = generateKey();  // UUID único
return api.deposit(amount, idempotencyKey);
```

Header enviado:
```
POST /api/v1/deposits
Idempotency-Key: 1234567890-abc123def456
Authorization: Bearer token
```

Se clicar 2x no botão rapidamente:
- Primeira chamada: `isPending = true`
- Segunda chamada: Bloqueada pela UI (`disabled={isPending}`)
- Backend: Vê mesma `Idempotency-Key`, retorna resultado anterior

## Invalidação de Queries

Após mutation bem-sucedida, invalida queries:

```jsx
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['transactions'] });
}
```

Isso força refetch automático de `/api/v1/transactions` se tiver.

## DevTools

TanStack Query DevTools aparece no canto inferior direito:

```
- Queries tab: Mostra todas as queries e seu estado
- Mutations tab: Histórico de mutations
- Timeline: Estado ao longo do tempo
```

Toggle com tecla: `F12` (você define)

## Exemplo Completo

```jsx
export function Wallet() {
  const [amount, setAmount] = useState('');
  const depositMutation = useDepositMutation();
  const { data: transactions } = useTransactions();

  const handleDeposit = async () => {
    if (!amount) return;

    try {
      const result = await depositMutation.mutateAsync(parseFloat(amount));
      setAmount('');
      console.log('Success:', result);
    } catch (error) {
      console.error('Failed:', error.message);
    }
  };

  return (
    <div>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        disabled={depositMutation.isPending}
      />

      <button
        onClick={handleDeposit}
        disabled={depositMutation.isPending || !amount}
      >
        {depositMutation.isPending ? 'Processando...' : 'Depositar'}
      </button>

      {depositMutation.error && (
        <p className="error">{depositMutation.error.message}</p>
      )}

      {depositMutation.isSuccess && (
        <p className="success">Depósito realizado!</p>
      )}

      <h3>Transações</h3>
      {transactions?.map((tx) => (
        <div key={tx.id}>
          {tx.type}: R$ {tx.amount}
        </div>
      ))}
    </div>
  );
}
```

## Comparação com Context API

| Feature | Context API | TanStack Query |
|---------|------------|----------------|
| Estado local | ✅ | ✅ |
| Cache | ❌ | ✅ |
| Refetch automático | ❌ | ✅ |
| Sincronização | Manual | Automática |
| DevTools | Não | Sim |
| Complexidade | Baixa | Média |

## Quando Usar TanStack Query

✅ **Use quando**:
- Dados vêm do servidor
- Precisa cache automático
- Refetch frequente
- Sincronização em tempo real
- App grande/complexa

❌ **Não use quando**:
- Só estado local
- Sem dados do servidor
- App simples
- Quer simplicidade máxima

## Migração de Context API

Se já tem Context API:

```jsx
// Antes
const { transactions } = useContext(TransactionContext);

// Depois - sem remover Context API!
const { data: transactions } = useQuery({
  queryKey: ['transactions'],
  queryFn: () => api.getTransactions(),
});
```

Funciona junto! Context API para auth, TanStack para dados.

## Documentação Oficial

https://tanstack.com/query/latest
