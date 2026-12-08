import * as StellarSdk from '@stellar/stellar-sdk';
import { server, fetchTransactionsPage, sendXlmTransaction } from '../src/services/stellar';
import { useWalletStore } from '../src/store/walletStore';

describe('stellar service & walletStore state resets', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetchTransactionsPage returns empty page on Horizon 404 NotFoundError', async () => {
    const callMock = jest.fn().mockRejectedValue({
      message: 'Not Found',
      response: { status: 404 },
    });
    const limitMock = jest.fn(() => ({ cursor: jest.fn(() => ({ call: callMock })), call: callMock }));
    const orderMock = jest.fn(() => ({ limit: limitMock }));
    const forAccountMock = jest.fn(() => ({ order: orderMock }));
    (server as any).operations = jest.fn(() => ({ forAccount: forAccountMock }));

    const page = await fetchTransactionsPage('GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF', 20);
    expect(page).toEqual({ records: [], nextCursor: null, hasMore: false });
  });

  it('sendXlmTransaction surfaces failing operation result codes and network error messages', async () => {
    const kp = StellarSdk.Keypair.random();
    (server as any).loadAccount = jest.fn().mockResolvedValue({ sequence: '100', accountId: () => kp.publicKey() });
    (server as any).fetchBaseFee = jest.fn().mockResolvedValue(100);

    const submitMock = jest.fn();
    (server as any).submitTransaction = submitMock;

    submitMock.mockRejectedValueOnce({
      response: {
        data: {
          extras: {
            result_codes: {
              transaction: 'tx_failed',
              operations: ['op_success', 'op_underfunded'],
            },
          },
        },
      },
    });

    await expect(
      sendXlmTransaction(kp.secret(), kp.publicKey(), '10'),
    ).rejects.toThrow('op_underfunded');

    submitMock.mockRejectedValueOnce(new Error('Network request failed'));
    await expect(
      sendXlmTransaction(kp.secret(), kp.publicKey(), '10'),
    ).rejects.toThrow('Network request failed');
  });

  it('useWalletStore.setWallet resets fundingStatus, balanceState, lastRefreshed, and pagination', async () => {
    useWalletStore.setState({
      publicKey: 'GOLD',
      balance: '99.00',
      fundingStatus: 'funded',
      balanceState: 'loaded',
      lastRefreshed: 123456,
      hasMoreTransactions: true,
      nextCursor: 'cursor-1',
    });

    const ok = await useWalletStore.getState().setWallet('GNEW', 'SNEW');
    expect(ok).toBe(true);
    const state = useWalletStore.getState();
    expect(state.publicKey).toBe('GNEW');
    expect(state.fundingStatus).toBe('unknown');
    expect(state.balanceState).toBe('idle');
    expect(state.lastRefreshed).toBeNull();
    expect(state.hasMoreTransactions).toBe(false);
    expect(state.nextCursor).toBeNull();
  });
});
