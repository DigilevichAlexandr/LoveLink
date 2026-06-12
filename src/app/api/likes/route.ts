import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { likeSchema } from "@/lib/validations";
import { createMatchIfMutual } from "@/lib/matches";

export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = likeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { toUserId, action } = parsed.data;

    if (toUserId === userId) {
      return NextResponse.json(
        { error: "Нельзя лайкнуть себя" },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: toUserId },
    });

    if (!targetUser || targetUser.isHidden) {
      return NextResponse.json(
        { error: "Пользователь не найден" },
        { status: 404 }
      );
    }

    if (action === "skip") {
      await prisma.skip.upsert({
        where: {
          fromUserId_toUserId: { fromUserId: userId, toUserId },
        },
        create: { fromUserId: userId, toUserId },
        update: {},
      });

      return NextResponse.json({ success: true, matched: false });
    }

    await prisma.like.upsert({
      where: {
        fromUserId_toUserId: { fromUserId: userId, toUserId },
      },
      create: { fromUserId: userId, toUserId },
      update: {},
    });

    const { created, matchId } = await createMatchIfMutual(userId, toUserId);

    return NextResponse.json({
      success: true,
      matched: created,
      matchId,
    });
  } catch (error) {
    console.error("Like error:", error);
    return NextResponse.json(
      { error: "Ошибка при обработке действия" },
      { status: 500 }
    );
  }
}
