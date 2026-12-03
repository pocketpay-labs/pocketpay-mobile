# PocketPay Mobile

[![CI](https://github.com/pocketpay-labs/pocketpay-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/pocketpay-labs/pocketpay-mobile/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/expo-~54.0.33-000020)
![React Native](https://img.shields.io/badge/react--native-0.81.5-61DAFB)
![TypeScript](https://img.shields.io/badge/typescript-~5.9.2-3178C6)

Non-custodial React Native / Expo wallet for the **PocketPay** ecosystem on Stellar. Supports wallet creation and import, XLM payments with QR scanning and explicit signing review, contacts, transaction history, biometric/passcode app lock, and Soroban Savings Vault integration.

> **Note:** Intentionally configured for **Stellar Testnet** development and experimentation. Testnet XLM has no real monetary value. Complete an independent security review before any Mainnet release.

---

## Ecosystem

| Repository | Purpose |
|---|---|
| **[pocketpay-mobile](https://github.com/pocketpay-labs/pocketpay-mobile)** | React Native / Expo mobile wallet |
| **[pocketpay-sdk](https://github.com/pocketpay-labs/pocketpay-sdk)** | TypeScript SDK for Stellar payments, accounts, and Soroban vault calls |
| **[pocketpay-contracts](https://github.com/pocketpay-labs/pocketpay-contracts)** | Soroban smart contracts (`SavingsVault`) |

---

## Key Features

- **Wallet Management**: Generate a new Stellar keypair or import an existing secret key (`S...`), persisted in `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), with backup acknowledgment reminders.
- **Biometric & Passcode App Lock**: Fail-closed `AppLockStore` + `LockScreen` that stores lock state in `SecureStore`, locks immediately on background/inactive transitions, and requires authentication before enabling/disabling app lock or revealing the secret key.
- **Payments & Signing Review**: Send XLM with `BigInt` stroop validation, reserve checks, memo byte-length validation, QR code scanning (`expo-camera`), and a dedicated `ReviewTransactionScreen` / `SignConfirmationScreen` with re-entrancy protection.
- **Contacts & History**: Address book management, recent recipients, pull-to-refresh Horizon transaction history, pending transaction tracking, and transaction detail deep views.
- **Soroban Savings Vault**: Deposit, withdraw, and view lock entries. Runs in mock mode by default when `EXPO_PUBLIC_VAULT_CONTRACT_ID` is unset, or interacts with the deployed `SavingsVault` Soroban contract with bounded confirmation polling when configured.
- **Theming & Diagnostics**: Light/dark theme support and a dev-only diagnostics screen (`app/diagnostics.tsx`) with sensitive-string redaction.

---

## Project Structure

```text
pocketpay-mobile/
├── app/                      # Expo Router file-based screens
│   ├── (auth)/               # Onboarding: create, import, wallet-creation-success
│   ├── (tabs)/               # Main tabs: home, history, vault, settings
│   ├── transaction/[id].tsx  # Transaction detail view
│   └── ...                   # send, receive, scan, review-transaction, sign-confirmation, contacts
├── src/
│   ├── components/           # Reusable UI components & modals
│   ├── features/             # Feature-specific hooks, previews, and helpers
│   ├── services/             # Stellar Horizon (stellar.ts) & Soroban Vault (vault.ts) clients
│   ├── store/                # Zustand stores (walletStore, appLockStore, appStore, signerStore, vaultStore)
│   ├── utils/                # Validation, stroop math, clipboard auto-clear, redaction, diagnostics
│   └── sdk-stub/             # Local pocketpay-sdk stub & API compatibility baseline
├── __tests__/ & tests/       # Jest unit & component test suites
├── docs/                     # Architecture, storage, testing, and contributor guides
├── shim.js & metro.config.js # Hermes/Metro polyfills for @stellar/stellar-sdk
└── .github/workflows/ci.yml  # CI: api:check, typecheck, Jest
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18`
- **Expo CLI** / **Xcode** (iOS simulator) or **Android Studio** (Android emulator)

### Installation & Setup

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Copy the environment template and adjust values as needed:
   ```bash
   cp .env.example .env
   ```
3. Start the Expo development server:
   ```bash
   npm start
   ```
   Platform shortcuts:
   ```bash
   npm run ios
   npm run android
   npm run web
   ```

---

## Environment Variables

Defined in [`.env.example`](.env.example):

| Variable | Description | Default |
|---|---|---|
| `EXPO_PUBLIC_STELLAR_NETWORK` | Target network (`TESTNET` / `PUBLIC`) | `TESTNET` |
| `EXPO_PUBLIC_STELLAR_HORIZON_URL` | Stellar Horizon URL (HTTPS required in release builds) | `https://horizon-testnet.stellar.org` |
| `EXPO_PUBLIC_STELLAR_NETWORK_PASSPHRASE` | Stellar network passphrase | `Test SDF Network ; September 2015` |
| `EXPO_PUBLIC_SOROBAN_RPC_URL` | Soroban RPC endpoint (HTTPS required in release builds) | `https://soroban-testnet.stellar.org` |
| `EXPO_PUBLIC_VAULT_CONTRACT_ID` | Deployed `SavingsVault` contract ID (`C...`). Leave empty for mock mode | `""` |
| `EXPO_PUBLIC_VAULT_ENABLED` | Toggle vault tab availability (`true` / `false`) | `true` |

---

## Security Considerations

- **Keychain / Keystore Storage**: Secret keys are stored in `expo-secure-store` with `WHEN_UNLOCKED_THIS_DEVICE_ONLY` (preventing iCloud/cloud backup sync). Non-sensitive UI state uses `AsyncStorage`. See [docs/storage.md](docs/storage.md).
- **Secret Hygiene**: Revealed secret keys in Settings are cleared when leaving the tab or backgrounding the app; copying a secret key schedules a 60-second clipboard auto-clear.
- **Route & Deep-Link Hardening**: Signing screens derive the active source public key and network from trusted store/config state, re-validate parameters before signing, and restrict deep-link replay to an explicit allowlist of internal routes.
- **Production Transport**: Non-development builds reject non-`https://` Horizon and Soroban RPC URLs, and Friendbot funding is restricted to `TESTNET`.

---

## Development & Testing

```bash
# TypeScript typecheck
npm run typecheck

# Verify pocketpay-sdk API compatibility baseline
npm run api:check

# Run Jest test suite
npm run test

# Run Expo ESLint
npm run lint
```

---

## Documentation, Contributing & Changelog

- **Architecture & Guides**: See [`docs/`](docs/) — including [Storage Guide](docs/storage.md), [Architecture Readiness Review](docs/architecture-readiness-review.md), and [Test-First Contribution Guide](docs/test-first-contribution-guide.md).
- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Changelog**: See [CHANGELOG.md](CHANGELOG.md).
