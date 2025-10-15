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
const suiAddress = keypair.getPublicKey().toSuiAddress();

const PACKAGE_ID = `0xce5a0522d8f83e3631beec5b7a61c6ce8dd4317a3b6f57fe37562c00fb0d81f7`;

const rpcUrl = getFullnodeUrl("testnet");
const suiClient = new SuiClient({ url: rpcUrl });

/**
 * Returning Objects: Exercise 1
 *
 * In this exercise, you will be returned a new object from a function and must transfer it to an
 * address, otherwise, the transaction will abort.
 *
 * When finished, run the following command in the scripts directory to test your solution:
 *
 * pnpm return-objects
 *
 * RESOURCES:
 * - https://sdk.mystenlabs.com/typescript/transaction-building/basics#transactions
 */
const main = async () => {
  // --- Task 1: Create a Transaction ---
  const tx = new Transaction();

  // --- Task 2: Call sui_nft::new() to create the object ---
  // Returns the newly created object handle we can pass around in this PTB.
  const nft = tx.moveCall({
    target: `${PACKAGE_ID}::sui_nft::new`,
  });

  // --- Task 3: Transfer the new object to YOUR address ---
  tx.transferObjects([nft], tx.pure.address(suiAddress));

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
