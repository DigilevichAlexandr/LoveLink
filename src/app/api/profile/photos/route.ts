import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/upload";
import { MAX_PHOTOS } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("photo") as File | null;
    const setAsAvatar = formData.get("setAsAvatar") === "true";

    if (!file) {
      return NextResponse.json(
        { error: "Файл не выбран" },
        { status: 400 }
      );
    }

    const photoCount = await prisma.photo.count({ where: { userId } });
    if (photoCount >= MAX_PHOTOS) {
      return NextResponse.json(
        { error: `Максимум ${MAX_PHOTOS} фотографий` },
        { status: 400 }
      );
    }

    const url = await saveUploadedFile(file);

    const photo = await prisma.photo.create({
      data: { userId, url },
    });

    if (setAsAvatar) {
      await prisma.user.update({
        where: { id: userId },
        data: { avatar: url },
      });
    }

    return NextResponse.json({ photo });
  } catch (error) {
    console.error("Photo upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ошибка загрузки" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { photoId } = await request.json();
    if (!photoId) {
      return NextResponse.json(
        { error: "ID фото не указан" },
        { status: 400 }
      );
    }

    const photo = await prisma.photo.findFirst({
      where: { id: photoId, userId },
    });

    if (!photo) {
      return NextResponse.json({ error: "Фото не найдено" }, { status: 404 });
    }

    await prisma.photo.delete({ where: { id: photoId } });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.avatar === photo.url) {
      const nextPhoto = await prisma.photo.findFirst({
        where: { userId },
        orderBy: { createdAt: "asc" },
      });
      await prisma.user.update({
        where: { id: userId },
        data: { avatar: nextPhoto?.url || null },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Photo delete error:", error);
    return NextResponse.json(
      { error: "Ошибка при удалении фото" },
      { status: 500 }
    );
  }
}
