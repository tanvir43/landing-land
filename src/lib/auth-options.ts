import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { tenantIsPubliclyAvailable } from "@/lib/tenant-lifecycle";
import {
  loadAdminUserForSession,
  provisionOAuthAdminUser,
} from "@/lib/signup-account";

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const facebookClientId = process.env.FACEBOOK_CLIENT_ID?.trim();
const facebookClientSecret = process.env.FACEBOOK_CLIENT_SECRET?.trim();

export const oauthProvidersAvailable = {
  google: Boolean(googleClientId && googleClientSecret),
  facebook: Boolean(facebookClientId && facebookClientSecret),
};

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;
      const user = await loadAdminUserForSession(credentials.email);
      if (!user) return null;
      if (!user.emailVerifiedAt) return null;
      const ok = await bcrypt.compare(credentials.password, user.password);
      if (!ok) return null;
      if (
        user.tenantId &&
        user.role !== "super_admin"
      ) {
        const tenant = await prisma.tenant.findUnique({
          where: { id: user.tenantId },
          select: { isActive: true, deletedAt: true },
        });
        if (!tenant || !tenantIsPubliclyAvailable(tenant)) return null;
      }
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenantId: user.tenantId,
      };
    },
  }),
];

if (oauthProvidersAvailable.google) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId!,
      clientSecret: googleClientSecret!,
    }),
  );
}

if (oauthProvidersAvailable.facebook) {
  providers.push(
    FacebookProvider({
      clientId: facebookClientId!,
      clientSecret: facebookClientSecret!,
    }),
  );
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/admin/login",
  },
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "credentials") return true;
      if (!user.email) return false;

      const name =
        user.name ||
        (typeof profile === "object" && profile && "name" in profile
          ? String((profile as { name?: string }).name ?? "")
          : "") ||
        user.email.split("@")[0];

      const dbUser = await provisionOAuthAdminUser({
        email: user.email,
        name,
        provider: account?.provider ?? "oauth",
        providerAccountId: account?.providerAccountId ?? user.id,
      });

      user.id = dbUser.id;
      (user as { role?: string }).role = dbUser.role;
      (user as { tenantId?: string | null }).tenantId = dbUser.tenantId;
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "tenant_admin";
        token.tenantId = (user as { tenantId?: string | null }).tenantId ?? null;
      } else if (account?.provider && account.provider !== "credentials" && token.email) {
        const dbUser = await loadAdminUserForSession(String(token.email));
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.tenantId = dbUser.tenantId;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) ?? "tenant_admin";
        session.user.tenantId = (token.tenantId as string | null | undefined) ?? null;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
