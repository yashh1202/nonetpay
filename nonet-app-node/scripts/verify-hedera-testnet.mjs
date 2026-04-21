/**
 * Verifies Hashio RPC + relayer key from `.env` (same as app gateway).
 * Run: node scripts/verify-hedera-testnet.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { JsonRpcProvider, Wallet, formatEther, getAddress } from "ethers";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");

function loadEnv() {
  if (!fs.existsSync(envPath)) {
    console.error("Missing .env — copy .env.example to .env and set RELAYER_PRIVATE_KEY");
    process.exit(1);
  }
  const txt = fs.readFileSync(envPath, "utf8");
  const m = txt.match(/^\s*RELAYER_PRIVATE_KEY\s*=\s*(.+)\s*$/m);
  if (!m) {
    console.error(".env must contain RELAYER_PRIVATE_KEY=");
    process.exit(1);
  }
  let v = m[1].trim();
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1);
  }
  return v.startsWith("0x") ? v : `0x${v}`;
}

const RPC_URL = "https://testnet.hashio.io/api";
const CONTRACT_ADDRESS = "0xc6C46289fA5FdC583Cdb5e5C2900af4333423787";
const EXPECTED_MIRROR_EVM = "0x681587d9b5ed96a142496b27c326eeae4ec71c25";

const pk = loadEnv();
const provider = new JsonRpcProvider(RPC_URL);
const wallet = new Wallet(pk, provider);

const mirror = await fetch(
  "https://testnet.mirrornode.hedera.com/api/v1/accounts/0.0.4866197"
).then((r) => r.json());

const mirrorEvm = getAddress(mirror.evm_address);
const derived = getAddress(wallet.address);

console.log("Relayer (derived):", derived);
console.log("Mirror 0.0.4866197 evm_address:", mirrorEvm);

if (mirrorEvm !== derived) {
  console.error("FAIL: derived address does not match Hedera mirror evm_address");
  process.exit(1);
}

const bal = await provider.getBalance(wallet.address);
console.log("Native balance (RPC):", formatEther(bal), "HBAR (18-dec display)");

const code = await provider.getCode(CONTRACT_ADDRESS);
if (!code || code === "0x") {
  console.error("FAIL: no contract code at", CONTRACT_ADDRESS);
  process.exit(1);
}
console.log("Contract bytecode length:", (code.length - 2) / 2, "bytes @", CONTRACT_ADDRESS);

console.log("OK: Hedera testnet creds + RPC + contract look consistent.");
