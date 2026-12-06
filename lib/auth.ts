import { timingSafeEqual } from "crypto";
import CredentialsProvider from "next-auth/providers/credentials";
import { NextAuthOptions } from "next-auth";
import { clearFailures, clientIp, isLockedOut, recordFailure } from "./login-rate-limit";

/** Error code the login dialog shows as "too many attempts". */
export const TOO_MANY_ATTEMPTS = "TooManyAttempts";

/** Constant-time comparison, so response timing doesn't leak how much of a guess was right. */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const validUsername = process.env.LOGIN_USERNAME;
        const validPassword = process.env.LOGIN_PASSWORD;
        // Without configured credentials nobody can log in (never compare against undefined).
        if (!validUsername || !validPassword) return null;

        const ip = clientIp(req?.headers);
        if (await isLockedOut(ip)) throw new Error(TOO_MANY_ATTEMPTS);

        const username = credentials?.username ?? "";
        const password = credentials?.password ?? "";
        // Both checks always run, so timing doesn't reveal whether the username was right.
        const userOk = safeEqual(username, validUsername);
        const passOk = safeEqual(password, validPassword);

        if (userOk && passOk) {
          await clearFailures(ip);
          return { id: "1", name: "Admin" };
        }
        await recordFailure(ip);
        return null;
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  // No fallback: in production NextAuth refuses to run without a secret, instead of
  // signing sessions with a guessable value.
  secret: process.env.NEXTAUTH_SECRET,
};
