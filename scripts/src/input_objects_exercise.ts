import { Transaction } from "@mysten/sui/transactions";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import { decodeSuiPrivateKey } from "@mysten/sui/cryptography";
import keyPairJson from "../keypair.json";

/**
 *
 * Global variables
 *
 * These variables are used throughout the exercise below.
 *
 */
const { secretKey } = decodeSuiPrivateKey(keyPairJson.privateKey);
const keypair = Ed25519Keypair.fromSecretKey(secretKey);

const PACKAGE_ID = `0x05f146fc130750378aafd8833328fb3c2be737deee0ac9ea8286666f94089600`;

const COUNTER_OBJECT_ID = `0x5910d51df8c80de01111394b3c1e4c53419dd76860e57aa01ed9a971812f351b`;

const rpcUrl = getFullnodeUrl("testnet");
const suiClient = new SuiClient({ url: rpcUrl });

/**
 * Objects as input: Exercise 1
 *
 * In this exercise, you use Sui objects as inputs in a PTB to update the value of a shared object.
 *
 * When finished, run the following command in the scripts directory to test your solution:
 *
 * pnpm input-objects
 *
 * RESOURCES:
 * - https://sdk.mystenlabs.com/typescript/transaction-building/basics#transactions
 */
const main = async () => {
  // --- Task 1: Create a Transaction ---
  const tx = new Transaction();

  // --- Task 2: Make a fee coin worth 10 microlamports (min fee in counter.move) ---
  // Split 10 from the gas coin to create a small coin we can pass as "fee".
  const [feeCoin] = tx.splitCoins(tx.gas, [tx.pure.u64(10)]);

  // --- Task 3: Call counter::increment(counter, fee) ---
  // target format: {package}::{module}::{function}
  tx.moveCall({
    target: `${PACKAGE_ID}::counter::increment`,
    arguments: [
      tx.object(COUNTER_OBJECT_ID), // the Counter object to increment
      feeCoin,                      // the fee coin we just created
    ],
  });

  // --- Task 4: Sign & execute, then print a visible result ---
  const result = await suiClient.signAndExecuteTransaction({
    signer: keypair,
    transaction: tx,
    options: {
      showEffects: true,
      showObjectChanges: true,
      showEvents: true,
    },
  });

  console.log("TX digest:", result.digest);
  console.log("Status:", result.effects?.status);
  console.log("Object changes:", result.objectChanges);
};

main();
