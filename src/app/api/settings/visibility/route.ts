import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { isHidden } = await request.json();

    if (typeof isHidden !== "boolean") {
      return NextResponse.json(
        { error: "Некорректное значение" },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: userId },
      data: { isHidden },
    });

    return NextResponse.json({ success: true, isHidden });
  } catch (error) {
    console.error("Visibility error:", error);
    return NextResponse.json(
      { error: "Ошибка при изменении видимости" },
      { status: 500 }
    );
  }
}
