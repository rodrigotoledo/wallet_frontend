# Integração com a API Rails

## CORS Configuration

O Rails precisa estar configurado para aceitar requisições do frontend.

No `config/initializers/cors.rb` (já deve estar):

```ruby
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins 'localhost:5173', '127.0.0.1:5173'  # Vite dev server
    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete],
      expose: ['X-Total-Count']
  end

  # Para production
  allow do
    origins ENV['FRONTEND_URL']
    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete]
  end
end
```

## Starting Both Servers

### Terminal 1 - API Rails
```bash
cd wallet_api
bundle install
rails db:setup
rails s -p 3000
```

### Terminal 2 - Frontend Vite
```bash
cd wallet_frontend
npm install
npm run dev
```

A app abre em `http://localhost:5173`

## Response Format

O API deve retornar JSON com:

### Login Success
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "balance": 100.00
  }
}
```

### Transaction Success
```json
{
  "balance": 150.00,
  "transaction": {
    "id": 1,
    "type": "deposit",
    "amount": 50.00,
    "idempotency_key": "unique-key"
  }
}
```

### Error Response
```json
{
  "message": "Insufficient balance",
  "errors": {
    "amount": "must be greater than 0"
  }
}
```

## Headers Importantes

Toda requisição de transação deve incluir:

```
Idempotency-Key: 1234567890-abc123def456
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

## Testing com cURL

```bash
# Login
curl -X POST http://localhost:3000/session \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Depositar
curl -X POST http://localhost:3000/api/v1/deposits \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: unique-key-123" \
  -H "Content-Type: application/json" \
  -d '{"amount":50.00}'
```

## Troubleshooting

### CORS Error
- Verifique se Rails está rodando na porta 3000
- Verifique a origem no `cors.rb`
- Reinicie o Rails após mudar CORS config

### 401 Unauthorized
- Token expirou
- Token inválido
- Header `Authorization` não está sendo enviado corretamente

### Idempotency-Key Duplicate
- Chave já foi processada antes
- Backend retorna o resultado anterior
- Comportamento esperado ✅
