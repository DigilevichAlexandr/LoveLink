import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { omitPassword } from "@/lib/user";

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const [likes, skips] = await Promise.all([
      prisma.like.findMany({
        where: { fromUserId: userId },
        select: { toUserId: true },
      }),
      prisma.skip.findMany({
        where: { fromUserId: userId },
        select: { toUserId: true },
      }),
    ]);

    const excludedIds = new Set([
      userId,
      ...likes.map((l) => l.toUserId),
      ...skips.map((s) => s.toUserId),
    ]);

    const users = await prisma.user.findMany({
      where: {
        id: { notIn: Array.from(excludedIds) },
        isHidden: false,
        name: { not: null },
        age: { not: null },
      },
      include: {
        photos: { orderBy: { createdAt: "asc" }, take: 5 },
      },
      take: 20,
      orderBy: { createdAt: "desc" },
    });

    const feed = users.map((user) => {
      const safeUser = omitPassword(user);
      return {
        ...safeUser,
        createdAt: safeUser.createdAt.toISOString(),
        updatedAt: safeUser.updatedAt.toISOString(),
      };
    });

    return NextResponse.json({ users: feed });
  } catch (error) {
    console.error("Feed error:", error);
    return NextResponse.json(
      { error: "Ошибка при загрузке ленты" },
      { status: 500 }
    );
  }
}
