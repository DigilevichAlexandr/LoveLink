import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { getOtherUserId } from "@/lib/matches";
import { omitPassword } from "@/lib/user";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { id } = await params;

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        user1: {
          include: { photos: { orderBy: { createdAt: "asc" } } },
        },
        user2: {
          include: { photos: { orderBy: { createdAt: "asc" } } },
        },
      },
    });

    if (!match) {
      return NextResponse.json({ error: "Совпадение не найдено" }, { status: 404 });
    }

    if (match.user1Id !== userId && match.user2Id !== userId) {
      return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
    }

    const otherUserId = getOtherUserId(match, userId);
    const otherUser = match.user1Id === otherUserId ? match.user1 : match.user2;
    const safeUser = omitPassword(otherUser);

    return NextResponse.json({
      match: {
        id: match.id,
        createdAt: match.createdAt.toISOString(),
        user: {
          ...safeUser,
          createdAt: safeUser.createdAt.toISOString(),
          updatedAt: safeUser.updatedAt.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error("Match detail error:", error);
    return NextResponse.json(
      { error: "Ошибка при загрузке совпадения" },
      { status: 500 }
    );
  }
}
