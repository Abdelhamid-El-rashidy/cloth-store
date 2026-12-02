import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { addressSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const parsed = addressSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid address." },
      { status: 400 }
    );
  }

  const count = await prisma.address.count({ where: { userId: user.id } });

  const address = await prisma.address.create({
    data: {
      ...parsed.data,
      line2: parsed.data.line2 || null,
      state: parsed.data.state,
      postalCode: parsed.data.postalCode || "",
      phone: parsed.data.phone || null,
      userId: user.id,
      isDefault: count === 0
    }
  });

  return NextResponse.json({ address }, { status: 201 });
}
