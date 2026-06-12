import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, clearAuthCookie } from "@/lib/auth";

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    await prisma.user.delete({ where: { id: userId } });

    const response = NextResponse.json({ success: true });
    response.cookies.set(clearAuthCookie());

    return response;
  } catch (error) {
    console.error("Account delete error:", error);
    return NextResponse.json(
      { error: "Ошибка при удалении аккаунта" },
      { status: 500 }
    );
  }
}
