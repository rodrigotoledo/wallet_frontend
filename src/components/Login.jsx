import { useState, useContext } from 'react';
import { AuthContext } from '../context/auth-context';
import { useDoubleClickProtection } from '../hooks/useDoubleClickProtection';

export function Login() {
  const { login, signup } = useContext(AuthContext);
  const { execute, isLoading, error } = useDoubleClickProtection();
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    email_address: '',
    password: '',
    password_confirmation: '',
    tenant_name: '',
  });
  const [validationErrors, setValidationErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await execute(async () => {
      try {
        if (isSignup) {
          await signup(
            formData.email_address,
            formData.password,
            formData.password_confirmation,
            formData.tenant_name
          );
        } else {
          await login(formData.email_address, formData.password);
        }
      } catch (err) {
        if (err.errors) {
          setValidationErrors(err.errors);
        }
        throw err;
      }
    });
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setFormData({
      email_address: '',
      password: '',
      password_confirmation: '',
      tenant_name: '',
    });
    setValidationErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 px-4 py-10">
      <div className="max-w-md w-full bg-white rounded-lg border border-indigo-100 shadow p-8">
        <h1 className="text-3xl font-bold text-center mb-4 text-gray-900">
          Carteira Digital
        </h1>
        <p className="text-center text-gray-600 text-base mb-10">
          {isSignup ? 'Criar nova conta' : 'Acessar sua carteira'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Organização
              </label>
              <input
                type="text"
                name="tenant_name"
                value={formData.tenant_name}
                onChange={handleChange}
                placeholder="Minha Empresa"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                disabled={isLoading}
              />
              {validationErrors.tenant_name && (
                <p className="text-red-500 text-sm mt-1">
                  {validationErrors.tenant_name}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email_address"
              value={formData.email_address}
              onChange={handleChange}
              placeholder="seu@email.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
              disabled={isLoading}
            />
            {validationErrors.email_address && (
              <p className="text-red-500 text-sm mt-1">
                {validationErrors.email_address}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={isSignup ? 'Mín. 8 caracteres' : ''}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
              disabled={isLoading}
            />
            {validationErrors.password && (
              <p className="text-red-500 text-sm mt-1">
                {validationErrors.password}
              </p>
            )}
          </div>

          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmar Senha
              </label>
              <input
                type="password"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                disabled={isLoading}
              />
              {validationErrors.password_confirmation && (
                <p className="text-red-500 text-sm mt-1">
                  {validationErrors.password_confirmation}
                </p>
              )}
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg shadow transition mt-8"
          >
            {isLoading
              ? 'Processando...'
              : isSignup
                ? 'Criar Conta'
                : 'Entrar'}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-200">
          <p className="text-center text-sm text-gray-600 mb-4">
            {isSignup
              ? 'Já tem uma conta?'
              : 'Não tem uma conta?'}
          </p>
          <button
            onClick={toggleMode}
            className="w-full px-6 py-3 border border-indigo-300 text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition"
          >
            {isSignup ? 'Fazer Login' : 'Criar Conta'}
          </button>
        </div>
      </div>
    </div>
  );
}
