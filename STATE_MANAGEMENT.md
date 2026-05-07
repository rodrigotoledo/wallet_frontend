# State Management - Opções

Como gerenciar estado na aplicação.

## Opção 1: Context API (ATUAL - Recomendado)

Simples, nativo do React, suficiente para a maioria dos casos.

```jsx
import { AuthContext } from './context/AuthContext';

export function MyComponent() {
  const { user, tenant, login, logout } = useContext(AuthContext);
  
  return <div>Usuário: {user.email_address}</div>;
}
```

**Vantagens**:
- ✅ Zero dependências externas
- ✅ Simples de debugar
- ✅ Perfeito para auth + UI state
- ✅ Rápido para pequenas/médias apps

**Desvantagens**:
- ❌ Re-renders desnecessários (sem otimização)
- ❌ Sem cache automático
- ❌ Sem devtools integradas

## Opção 2: TanStack Query (React Query) - OPCIONAL

Para **data fetching + caching** automático do servidor.

### Instalação

```bash
npm install @tanstack/react-query
```

### Setup

```jsx
// src/context/QueryProvider.jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export function QueryProvider({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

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

### Uso

```jsx
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../services/api';

export function Wallet() {
  // Fetch com cache automático
  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => api.getTransactions(),
  });

  // Mutation com invalidação automática
  const depositMutation = useMutation({
    mutationFn: (amount) => api.deposit(amount, generateKey()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  return (
    <div>
      {isLoading ? <p>Carregando...</p> : <TransactionList transactions={transactions} />}
      <button onClick={() => depositMutation.mutate(100)}>
        Depositar R$ 100
      </button>
    </div>
  );
}
```

**Vantagens**:
- ✅ Cache automático
- ✅ Refetch automático
- ✅ Background updates
- ✅ Sincronização automática
- ✅ DevTools integradas

**Desvantagens**:
- ❌ Mais complexo
- ❌ Curva de aprendizado
- ❌ Overkill para estado simples

## Decisão: Qual Usar?

### Use Context API se:
- ✅ Estado pequeno/médio
- ✅ Sem grande volume de dados
- ✅ Mudanças infrequentes
- ✅ App simples/protótipo

### Use TanStack Query se:
- ✅ Grandes volumes de dados
- ✅ Precisa refetch frequente
- ✅ Cache é importante
- ✅ Sincronização em tempo real
- ✅ App grande/complexa

## APLICAÇÃO ATUAL

**Usando**: Context API
**Motivo**: Perfeito para carteira digital com auth + saldo local

```jsx
{user, tenant, logout} ← Context API
saldo ← Local state (useState)
histórico ← Local state (useState)
```

Se precisar depois:
- Adicione TanStack Query
- Mantenha AuthContext como está
- Migre dados do servidor gradualmente

## Exemplo: Adicionar TanStack Later

Quando a app crescer:

```jsx
// Antes (Context + Local State)
const [transactions, setTransactions] = useState([]);

// Depois (TanStack Query)
const { data: transactions } = useQuery({
  queryKey: ['transactions'],
  queryFn: () => api.getTransactions(),
});

// Tudo funciona igual!
```

## Troubleshooting

### Erro: "Invalid hook call"

**Causa**: ReactQueryProvider faltando no main.jsx

**Solução 1** (Remover TanStack - FEITO):
```jsx
// ❌ Remova se não estiver usando
<ReactQueryProvider>
  <App />
</ReactQueryProvider>

// ✅ Volte para:
<App />
```

**Solução 2** (Se quer usar TanStack):
```jsx
// Instale:
npm install @tanstack/react-query

// Adicione no main.jsx:
import { QueryProvider } from './context/QueryProvider';
<QueryProvider>
  <AuthProvider>
    <App />
  </AuthProvider>
</QueryProvider>
```

### Re-renders excessivos

Com Context API, toda mudança re-renderiza tudo. Para otimizar:

```jsx
// Divida em múltiplos contexts
<AuthProvider>      {/* Só user/auth */}
  <UIProvider>      {/* Só UI state */}
    <App />
  </UIProvider>
</AuthProvider>
```

Ou use TanStack Query.

## DevTools

### Context API
- Usar React DevTools do browser
- Adicionar logs manuais

### TanStack Query
```bash
npm install @tanstack/react-query-devtools
```

```jsx
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

<QueryClientProvider client={queryClient}>
  <App />
  <ReactQueryDevtools initialIsOpen={false} />
</QueryClientProvider>
```

## Recomendação

**AGORA**: Context API ✅
- Simples, funciona bem
- App começa pequena

**SE CRESCER**: Adicione TanStack
- Sem quebrar código existente
- Migração gradual
