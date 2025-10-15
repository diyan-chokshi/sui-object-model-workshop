import { Transaction } from "@mysten/sui/transactions";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import { decodeSuiPrivateKey } from "@mysten/sui/cryptography";
import keyPairJson from "../keypair.json";

/** Global setup */
const { secretKey } = decodeSuiPrivateKey(keyPairJson.privateKey);
const keypair = Ed25519Keypair.fromSecretKey(secretKey);

const PACKAGE_ID = `0x9603a31f4b3f32843b819b8ed85a5dd3929bf1919c6693465ad7468f9788ef39`;
const VAULT_ID   = `0x8d85d37761d2a4e391c1b547c033eb0e22eb5b825820cbcc0c386b8ecb22be33`;
const EXPECTED_CODE = 745223;                       // use number (no `n`) to avoid TS BigInt target issues
const SUI_TYPE = "0x2::sui::SUI";                   // <— type arg we must pass

const rpcUrl = getFullnodeUrl("testnet");
const suiClient = new SuiClient({ url: rpcUrl });

const main = async () => {
  // Task 1: new Transaction
  const tx = new Transaction();

  // (optional) set gas budget explicitly so dry-run doesn’t need to auto-estimate
  tx.setGasBudget(20_000_000);

  // Task 2: create key -> key::new
  const keyObj = tx.moveCall({
    target: `${PACKAGE_ID}::key::new`,
    arguments: [],
  });

  // Task 3: set code -> key::set_code(u64)
  tx.moveCall({
    target: `${PACKAGE_ID}::key::set_code`,
    arguments: [keyObj, tx.pure.u64(EXPECTED_CODE)],
  });

  // Task 4: withdraw from vault -> vault::withdraw<T>(vault, key)
  // IMPORTANT: pass the type argument <0x2::sui::SUI>
  const withdrawnCoin = tx.moveCall({
    target: `${PACKAGE_ID}::vault::withdraw`,
    typeArguments: [SUI_TYPE],                   // <— fix: supply T = SUI
    arguments: [tx.object(VAULT_ID), keyObj],
  });

  // Task 5: transfer SUI to me
  tx.transferObjects([withdrawnCoin], tx.pure.address(keyPairJson.publicAddress));

  // Task 6: sign + execute
  const result = await suiClient.signAndExecuteTransaction({
    signer: keypair,
    transaction: tx,
    options: {
      showEffects: true,
      showEvents: true,
      showObjectChanges: true,
      showBalanceChanges: true,
    },
    requestType: "WaitForLocalExecution",
  });

  console.log("\nPTB submitted!");
  console.log("Digest:", result.digest);
  console.log("Status:", result.effects?.status.status);
  console.log("Explorer:", `https://suiscan.xyz/testnet/tx/${result.digest}`);
};

main();
