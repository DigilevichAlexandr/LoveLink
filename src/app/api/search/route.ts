import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth";
import { searchSchema } from "@/lib/validations";
import type { Prisma } from "@prisma/client";
import { omitPassword } from "@/lib/user";

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters = searchSchema.safeParse({
      ageFrom: searchParams.get("ageFrom") || undefined,
      ageTo: searchParams.get("ageTo") || undefined,
      gender: searchParams.get("gender") || undefined,
      city: searchParams.get("city") || undefined,
    });

    if (!filters.success) {
      return NextResponse.json(
        { error: filters.error.issues[0].message },
        { status: 400 }
      );
    }

    const { ageFrom, ageTo, gender, city } = filters.data;

    const where: Prisma.UserWhereInput = {
      id: { not: userId },
      isHidden: false,
      name: { not: null },
      age: { not: null },
    };

    if (gender) where.gender = gender;
    if (city) where.city = { contains: city, mode: "insensitive" };
    if (ageFrom || ageTo) {
      where.age = {};
      if (ageFrom) where.age.gte = ageFrom;
      if (ageTo) where.age.lte = ageTo;
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        photos: { orderBy: { createdAt: "asc" }, take: 5 },
      },
      take: 30,
      orderBy: { createdAt: "desc" },
    });

    const result = users.map((user) => {
      const safeUser = omitPassword(user);
      return {
        ...safeUser,
        createdAt: safeUser.createdAt.toISOString(),
        updatedAt: safeUser.updatedAt.toISOString(),
      };
    });

    return NextResponse.json({ users: result });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Ошибка при поиске" },
      { status: 500 }
    );
  }
}
