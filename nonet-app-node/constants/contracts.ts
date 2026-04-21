import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra as
  | { relayerPrivateKey?: string }
  | undefined;

/**
 * Relayer key: set `RELAYER_PRIVATE_KEY` in `nonet-app-node/.env` (see `.env.example`).
 * Injected at build time via `app.config.js` → `expo.extra`.
 */
function getRelayerPrivateKey(): string {
  const fromExtra = extra?.relayerPrivateKey?.trim();
  if (fromExtra) {
    return fromExtra.startsWith("0x") ? fromExtra : `0x${fromExtra}`;
  }
  return "";
}

// Contract configuration constants (Hedera Testnet — JSON-RPC / EVM)
export const CONTRACT_CONFIG = {
  RPC_URL: "https://testnet.hashio.io/api",
  /** EIP-3009 token contract deployed on Hedera testnet (EVM address). */
  CONTRACT_ADDRESS: "0xc6C46289fA5FdC583Cdb5e5C2900af4333423787",
  get RELAYER_PRIVATE_KEY(): string {
    return getRelayerPrivateKey();
  },
};

// Contract ABI for transferWithAuthorization function
export const CONTRACT_ABI = [
  {
    inputs: [
      { internalType: "address", name: "from", type: "address" },
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "value", type: "uint256" },
      { internalType: "uint256", name: "validAfter", type: "uint256" },
      { internalType: "uint256", name: "validBefore", type: "uint256" },
      { internalType: "bytes32", name: "nonce", type: "bytes32" },
      { internalType: "bytes", name: "signature", type: "bytes" },
    ],
    name: "transferWithAuthorization",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

// Transaction payload structure for mesh network broadcasting
export interface TransactionPayload {
  type: "TRANSFER_WITH_AUTHORIZATION";
  contractAddress: string;
  functionName: string;
  parameters: {
    from: string;
    to: string;
    value: string;
    validAfter: string;
    validBefore: string;
    nonce: string;
    signature: string;
  };
}
