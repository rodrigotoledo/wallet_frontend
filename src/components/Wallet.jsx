import { useState, useContext } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AuthContext } from '../context/auth-context';
import { useProfile } from '../hooks/useProfile';
import { useTransactions } from '../hooks/useTransactions';
import { useDepositMutation } from '../hooks/useDepositMutation';
import { useWithdrawalMutation } from '../hooks/useWithdrawalMutation';
import { useTransferMutation } from '../hooks/useTransferMutation';
import { useTenantUsers } from '../hooks/useTenantUsers';

export function Wallet() {
  const queryClient = useQueryClient();
  const { user, tenant, logout, updateUser } = useContext(AuthContext);
  const { data: profile } = useProfile();
  const { data: transactions = [] } = useTransactions();
  const depositMutation = useDepositMutation();
  const withdrawalMutation = useWithdrawalMutation();
  const transferMutation = useTransferMutation();
  const { data: tenantUsers = [] } = useTenantUsers();

  const currentUser = profile?.user || user;
  const currentTenant = profile?.tenant || tenant;
  const balance = Number(currentUser?.balance || 0);
  const [activeTab, setActiveTab] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [successMsg, setSuccessMsg] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const isLoading = depositMutation.isPending || withdrawalMutation.isPending || transferMutation.isPending;
  const mutationError = depositMutation.error || withdrawalMutation.error || transferMutation.error;
  const error = validationError || mutationError;
  const errorMessage = typeof error === 'string' ? error : error?.message;

  const isDeposit = (transaction) => {
    return transaction.type?.toLowerCase() === 'deposit';
  };

  const isTransfer = (transaction) => {
    return transaction.type?.toLowerCase() === 'transfer';
  };

  const transactionKey = (transaction, index) => {
    return [
      transaction.uniqueKey,
      transaction.id,
      transaction.type,
      transaction.amount,
      transaction.created_at,
      index,
    ].filter(Boolean).join('-');
  };

  const handleDeposit = async () => {
    setValidationError(null);

    if (!amount || parseFloat(amount) <= 0) {
      setValidationError('Valor deve ser maior que 0');
      return;
    }

    try {
      const result = await depositMutation.mutateAsync(parseFloat(amount));
      updateUser({ balance: result.balance });
      setSuccessMsg(`Depósito de R$ ${amount} realizado com sucesso!`);
      setAmount('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Deposit error:', err);
    }
  };

  const handleWithdrawal = async () => {
    setValidationError(null);

    if (!amount || parseFloat(amount) <= 0) {
      setValidationError('Valor deve ser maior que 0');
      return;
    }

    if (parseFloat(amount) > balance) {
      setValidationError('Saldo insuficiente');
      return;
    }

    try {
      const result = await withdrawalMutation.mutateAsync(parseFloat(amount));
      updateUser({ balance: result.balance });
      setSuccessMsg(`Saque de R$ ${amount} realizado com sucesso!`);
      setAmount('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Withdrawal error:', err);
    }
  };

  const handleTransfer = async () => {
    setValidationError(null);

    if (!amount || parseFloat(amount) <= 0) {
      setValidationError('Valor deve ser maior que 0');
      return;
    }

    if (!recipientId) {
      setValidationError('Selecione um destinatário');
      return;
    }

    if (parseFloat(amount) > balance) {
      setValidationError('Saldo insuficiente');
      return;
    }

    try {
      const result = await transferMutation.mutateAsync({
        recipientId: parseInt(recipientId),
        amount: parseFloat(amount)
      });
      updateUser({ balance: result.balance });
      setSuccessMsg(`Transferência de R$ ${amount} realizada com sucesso!`);
      setAmount('');
      setRecipientId('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Transfer error:', err);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Tenant Header */}
        {currentTenant && (
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg p-6 mb-8 shadow">
            <div className="flex flex-col gap-5 sm:flex-row sm:justify-between sm:items-start">
              <div>
                <p className="text-sm opacity-90 font-semibold">ORGANIZAÇÃO</p>
                <h2 className="text-2xl font-bold">{currentTenant.name}</h2>
                <p className="text-sm opacity-75 mt-1">
                  Subdomínio: <code className="bg-black/20 px-2 py-1 rounded">
                    {currentTenant.subdomain}
                  </code>
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-sm opacity-90">{currentUser?.email_address}</p>
                <p className="text-xs opacity-75 mt-2">ID: {currentTenant.id}</p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Minha Carteira</h1>
          <button
            onClick={handleLogout}
            disabled={isLoading}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition shadow"
          >
            {isLoading ? 'Desconectando...' : 'Sair'}
          </button>
        </div>

        {/* User Info */}
        <div className="bg-white rounded-lg border border-indigo-100 shadow p-6 sm:p-8 mb-8">
          <p className="text-gray-600 mb-2">Bem-vindo(a),</p>
          <p className="text-2xl font-bold text-gray-900 mb-4">{currentUser?.email_address}</p>

          {/* Balance */}
          <div className="bg-gradient-to-r from-indigo-500 to-blue-500 rounded-lg p-6 sm:p-8 text-white shadow">
            <p className="text-sm font-semibold opacity-90 mb-2">SALDO DISPONÍVEL</p>
            <p className="text-4xl font-bold">R$ {balance.toFixed(2)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transaction Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-indigo-100 shadow p-6 sm:p-8">
              <div className="grid grid-cols-3 gap-3 mb-6">
                <button
                  onClick={() => {
                    setActiveTab('deposit');
                    setSuccessMsg(null);
                  }}
                  className={`px-4 py-3 font-semibold rounded-lg transition text-sm ${
                    activeTab === 'deposit'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Depositar
                </button>
                <button
                  onClick={() => {
                    setActiveTab('withdrawal');
                    setSuccessMsg(null);
                  }}
                  className={`px-4 py-3 font-semibold rounded-lg transition text-sm ${
                    activeTab === 'withdrawal'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Sacar
                </button>
                <button
                  onClick={() => {
                    setActiveTab('transfer');
                    setSuccessMsg(null);
                  }}
                  className={`px-4 py-3 font-semibold rounded-lg transition text-sm ${
                    activeTab === 'transfer'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Transferir
                </button>
              </div>

              <div className="space-y-4">
                {activeTab === 'transfer' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Destinatário
                    </label>
                    <select
                      value={recipientId}
                      onChange={(e) => {
                        setRecipientId(e.target.value);
                        setSuccessMsg(null);
                      }}
                      disabled={isLoading}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                    >
                      <option value="">Selecione um destinatário</option>
                      {tenantUsers.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name || user.email_address}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setSuccessMsg(null);
                    }}
                    disabled={isLoading}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                    placeholder="0.00"
                  />
                </div>

                {errorMessage && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm">{errorMessage}</p>
                  </div>
                )}

                {successMsg && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 text-sm">{successMsg}</p>
                  </div>
                )}

                <button
                  onClick={
                    activeTab === 'deposit' ? handleDeposit :
                    activeTab === 'withdrawal' ? handleWithdrawal :
                    handleTransfer
                  }
                  disabled={isLoading || !amount || (activeTab === 'transfer' && !recipientId)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 rounded-lg transition shadow"
                >
                  {isLoading
                    ? 'Processando...'
                    : activeTab === 'deposit'
                      ? 'Depositar'
                      : activeTab === 'withdrawal'
                        ? 'Sacar'
                        : 'Transferir'}
                </button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  Cliques múltiplos são protegidos automaticamente
                </p>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-indigo-100 shadow p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                Histórico
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {transactions.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-8">
                    Nenhuma transação
                  </p>
                ) : (
                  transactions.map((tx, index) => (
                    <div
                      key={transactionKey(tx, index)}
                      className={`p-4 rounded-lg shadow ${
                        isDeposit(tx)
                          ? 'bg-green-50 border border-green-200'
                          : isTransfer(tx)
                            ? 'bg-blue-50 border border-blue-200'
                            : 'bg-red-50 border border-red-200'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <p
                          className={`font-semibold ${
                            isDeposit(tx)
                              ? 'text-green-700'
                              : isTransfer(tx)
                                ? 'text-blue-700'
                                : 'text-red-700'
                          }`}
                        >
                          {isDeposit(tx) ? '+' : '-'} R$ {parseFloat(tx.amount).toFixed(2)}
                        </p>
                        {tx.created_at && (
                          <span className="text-xs text-gray-500">
                            {new Date(tx.created_at).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 break-all">
                        {isTransfer(tx) && tx.recipient ? `Para: ${tx.recipient.name || tx.recipient.email}` : `#${tx.id}`}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 capitalize">
                        {tx.type?.toLowerCase()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
