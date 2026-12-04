import crypto from "crypto";

const SECRET = process.env.OTP_SECRET || process.env.AUTH_SECRET || "linkly-default-secure-salt-key-2025";

export function generateSecureOtp(): string {
  // Generate random 6-digit number between 100000 and 999999
  const buffer = crypto.randomBytes(4);
  const num = (buffer.readUInt32BE(0) % 900000) + 100000;
  return num.toString();
}

export function hashOtp(code: string, email: string): string {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`${email.toLowerCase()}:${code}`)
    .digest("hex");
}

export function hashIp(ip: string): string {
  const secret = process.env.IP_HASH_SECRET || SECRET;
  return crypto.createHmac("sha256", secret).update(ip).digest("hex").slice(0, 24);
}

export function generateCollisionResistantCode(length = 7): string {
  // Nanoid-like custom alphabet (avoiding ambiguous chars like 0, O, I, l)
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += alphabet[bytes[i] % alphabet.length];
  }
  return result;
}
