import { act, renderHook } from '@testing-library/react-native';
import { useVaultAction, type VaultActionRunResult } from '../src/hooks/useVaultAction';

describe('useVaultAction', () => {
  it('returns { ok: true, txHash } and transitions to confirmed on success', async () => {
    const { result } = renderHook(() => useVaultAction<string, void>());
    let confirmArg: string | undefined;
    let outcome: VaultActionRunResult | undefined;

    await act(async () => {
      outcome = await result.current.run({
        sign: async () => 'signed',
        submit: async () => ({ txHash: 'tx-abc-123' }),
        confirm: async (txHash) => {
          confirmArg = txHash;
        },
      });
    });

    expect(confirmArg).toBe('tx-abc-123');
    expect(outcome).toEqual({ ok: true, txHash: 'tx-abc-123' });
    expect(result.current.status).toEqual({ state: 'confirmed', txHash: 'tx-abc-123' });
  });

  it('returns { ok: false, error } and transitions to failed when a step throws', async () => {
    const { result } = renderHook(() => useVaultAction<string, void>());
    let outcome: VaultActionRunResult | undefined;

    await act(async () => {
      outcome = await result.current.run({
        sign: async () => 'signed',
        submit: async () => {
          throw new Error('Insufficient balance');
        },
        confirm: async () => {},
      });
    });

    expect(outcome).toEqual({ ok: false, error: 'Insufficient balance' });
    expect(result.current.status).toEqual({ state: 'failed', error: 'Insufficient balance' });
  });
});
