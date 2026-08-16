/**
 * SHA-256 provider loaded lazily so repository/unit tests can inject a hash
 * function without initialising the native Expo module.
 */
export async function sha256Hex(text: string): Promise<string> {
  const Crypto = await import('expo-crypto');
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text, {
    encoding: Crypto.CryptoEncoding.HEX,
  });
}
