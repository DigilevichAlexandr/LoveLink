import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { avatar } = await request.json();
    if (!avatar || typeof avatar !== "string") {
      return NextResponse.json(
        { error: "URL аватара не указан" },
        { status: 400 }
      );
    }

    const photo = await prisma.photo.findFirst({
      where: { userId, url: avatar },
    });

    if (!photo) {
      return NextResponse.json(
        { error: "Фото не найдено в вашем профиле" },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: userId },
      data: { avatar },
    });

    return NextResponse.json({ success: true, avatar });
  } catch (error) {
    console.error("Avatar update error:", error);
    return NextResponse.json(
      { error: "Ошибка при установке аватара" },
      { status: 500 }
    );
  }
}
