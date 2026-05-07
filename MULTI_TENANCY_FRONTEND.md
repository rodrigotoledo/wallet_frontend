# Multi-Tenancy - Frontend Guide

Como o frontend lida com múltiplos tenants.

## Estado da Autenticação

O `AuthContext` gerencia:
- `user` - Dados do usuário autenticado
- `tenant` - Dados da organização
- `token` - JWT para requisições

```javascript
const { user, tenant, isAuthenticated } = useContext(AuthContext);

user = {
  id: 1,
  email_address: "admin@empresa.com",
  tenant_id: 1
};

tenant = {
  id: 1,
  name: "Minha Empresa",
  subdomain: "minha-empresa"
};
```

## Fluxo de Signup

### 1. Tela de Signup
```
[Login] <-> [Signup]
```

Clique em "Criar Conta" para alternar.

### 2. Preencher Formulário
- Nome da Organização (ex: "Acme Corp")
- Email (ex: "admin@acmecorp.com")
- Senha (mín. 8 caracteres)
- Confirmar Senha

### 3. Validações
Erros são exibidos sob cada campo:
- ✅ Email já existe neste tenant
- ✅ Senha muito curta
- ✅ Senhas não conferem
- ✅ Nome da org em branco

### 4. Sucesso
Backend:
1. Cria `Tenant` com subdomain automático (ex: `acme-corp`)
2. Cria `User` como admin
3. Cria `Account` (carteira) com saldo 0.0
4. Retorna JWT + tenant info

Frontend:
1. Salva em localStorage
2. Redireciona para carteira
3. Mostra tenant info no header

## Storage Local

Dados salvos em `localStorage`:

```javascript
localStorage.getItem('auth_token')     // JWT
localStorage.getItem('user_data')      // User info
localStorage.getItem('tenant_data')    // Tenant info
```

**Ao deslogar**:
```javascript
localStorage.removeItem('auth_token')
localStorage.removeItem('user_data')
localStorage.removeItem('tenant_data')
```

## Requisições com Tenant

Toda requisição autenticada envia:
```
GET /api/v1/deposits
Authorization: Bearer eyJhbGc...
```

Backend usa o JWT para:
1. Extrair `user_id`
2. Carregar User
3. Settar `Current.tenant` = `user.tenant`
4. Filtrar resultados por tenant

## Componente Wallet

Exibe:
- **Tenant Info** - Nome, subdomain, ID
- **User Email** - Email do usuário logado
- **Saldo** - Balance da Account
- **Transações** - Histórico local

```jsx
{tenant && (
  <div className="tenant-header">
    <h2>{tenant.name}</h2>
    <code>{tenant.subdomain}</code>
  </div>
)}
```

## API Client

Sendings headers automáticos:

```javascript
// src/services/api.js
request(endpoint, options) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${this.token}`,
    ...options.headers
  };
  
  return fetch(API_URL + endpoint, { ...options, headers });
}
```

## Erros Comuns

### "401 Unauthorized"
- Token expirou
- Token inválido
- Logout e faça login novamente

### "CORS Error"
- Frontend em `http://localhost:5173`
- Backend deve estar rodando em `http://localhost:3000`
- Verificar `config/initializers/cors.rb`

### "Tenant not found"
- User foi deletado
- Tenant foi desativado
- JWT desincronizado com banco

## Desenvolvimento

### Adicionar novo campo ao Tenant

1. Migration no Rails:
```bash
rails g migration AddLogoUrlToTenants logo_url:string
```

2. Atualizar RegistrationService (se necessário)

3. Atualizar resposta do SessionsController:
```ruby
tenant: {
  id: user.tenant.id,
  name: user.tenant.name,
  subdomain: user.tenant.subdomain,
  logo_url: user.tenant.logo_url  # Novo
}
```

4. Usar no Frontend:
```jsx
<img src={tenant.logo_url} alt={tenant.name} />
```

### Múltiplos usuários por Tenant

Já suportado! Um tenant pode ter múltiplos Users:

```ruby
tenant.users  # Todos os users do tenant
```

Implemente um painel admin para gerenciar usuários:

```jsx
function AdminPanel() {
  const { tenant } = useContext(AuthContext);
  
  return (
    <div>
      <h1>Gerenciar Usuários - {tenant.name}</h1>
      {/* Lista de users */}
    </div>
  );
}
```

## Segurança

✅ **Token salvo**: localStorage é seguro do XSS (httponly=false no frontend)
✅ **Isolamento**: Cada tenant vê apenas seus dados
✅ **CORS**: Apenas domínios permitidos
✅ **Rate limiting**: Sessions tem rate limit de 10 login/3min

⚠️ **Considerações**:
- localStorage não é tão seguro quanto sessionStorage com httponly
- Para apps críticas, usar httponly cookies no backend
- Implementar refresh token rotation
- Logout quando detectar token inválido

## Testing Isolamento

### 1. Criar 2 tenants diferentes

Abra duas abas:
- Aba 1: Cria "Empresa A" com admin@empresaa.com
- Aba 2: Cria "Empresa B" com admin@empresab.com

### 2. Fazer depósitos

- Aba 1: Deposita R$ 100.00
- Aba 2: Deposita R$ 50.00

### 3. Verificar isolamento

- Aba 1: Saldo deve ser R$ 100.00
- Aba 2: Saldo deve ser R$ 50.00
- Histórico de cada aba mostra apenas transações daquela aba

### 4. DevTools

**Network tab**:
```
POST /api/v1/deposits
Authorization: Bearer <token-tenant-1>
```

A requisição contém o token do tenant 1, então backend filtra pelos dados do tenant 1.

## Roadmap

- [ ] Invite outros usuários para o tenant
- [ ] Admin panel para gerenciar usuários
- [ ] Settings do tenant (nome, logo, etc)
- [ ] Billing & planos
- [ ] Audit log de transações por tenant
- [ ] Two-factor authentication
- [ ] Refresh token com rotation
- [ ] Single Sign-On (SSO)
