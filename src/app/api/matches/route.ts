import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { getOtherUserId } from "@/lib/matches";
import { omitPassword } from "@/lib/user";

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const matches = await prisma.match.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        user1: {
          include: { photos: { take: 1, orderBy: { createdAt: "asc" } } },
        },
        user2: {
          include: { photos: { take: 1, orderBy: { createdAt: "asc" } } },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = matches.map((match) => {
      const otherUserId = getOtherUserId(match, userId);
      const otherUser = match.user1Id === otherUserId ? match.user1 : match.user2;
      const safeUser = omitPassword(otherUser);
      const lastMessage = match.messages[0];

      return {
        id: match.id,
        createdAt: match.createdAt.toISOString(),
        user: {
          ...safeUser,
          createdAt: safeUser.createdAt.toISOString(),
          updatedAt: safeUser.updatedAt.toISOString(),
        },
        lastMessage: lastMessage
          ? {
              text: lastMessage.text,
              createdAt: lastMessage.createdAt.toISOString(),
              senderId: lastMessage.senderId,
            }
          : null,
      };
    });

    return NextResponse.json({ matches: result });
  } catch (error) {
    console.error("Matches error:", error);
    return NextResponse.json(
      { error: "Ошибка при загрузке совпадений" },
      { status: 500 }
    );
  }
}
