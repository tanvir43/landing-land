import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/api-helpers";
import { decryptPassword } from "@/lib/password-vault";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; userId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { session, response } = await requireSuperAdmin();
  if (!session) return response;

  const { id, userId } = await context.params;

  const user = await prisma.adminUser.findUnique({
    where: { id: userId },
    select: { id: true, email: true, tenantId: true, role: true, passwordEnc: true },
  });

  if (!user || user.tenantId !== id) {
    return NextResponse.json({ error: "Admin not found" }, { status: 404 });
  }
  if (user.role === "super_admin") {
    return NextResponse.json(
      { error: "Cannot reveal a super admin password from tenant scope" },
      { status: 403 },
    );
  }
  if (!user.passwordEnc) {
    return NextResponse.json(
      { error: "Password not stored. Reset the password to enable viewing." },
      { status: 410 },
    );
  }

  try {
    const plain = decryptPassword(user.passwordEnc);
    console.info(
      `[password-reveal] actor=${session.user?.id} target=${user.id} tenant=${id} email=${user.email}`,
    );
    return NextResponse.json(
      { password: plain },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to decrypt password" }, { status: 500 });
  }
}
