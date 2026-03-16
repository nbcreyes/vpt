import { generateKeyPairSync } from "crypto";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});

const priv = privateKey
  .export({ type: "pkcs8", format: "pem" })
  .replace(/\n/g, "\\n");

const pub = publicKey
  .export({ type: "spki", format: "pem" })
  .replace(/\n/g, "\\n");

console.log("\n── JWT_PRIVATE_KEY ──────────────────────────────────────");
console.log(`JWT_PRIVATE_KEY="${priv}"`);
console.log("\n── JWT_PUBLIC_KEY ───────────────────────────────────────");
console.log(`JWT_PUBLIC_KEY="${pub}"`);
console.log("\nCopy both lines into your .env file.\n");