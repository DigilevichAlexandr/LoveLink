import { prisma } from "./prisma";

export async function createMatchIfMutual(
  fromUserId: string,
  toUserId: string
): Promise<{ created: boolean; matchId?: string }> {
  const mutualLike = await prisma.like.findUnique({
    where: {
      fromUserId_toUserId: {
        fromUserId: toUserId,
        toUserId: fromUserId,
      },
    },
  });

  if (!mutualLike) {
    return { created: false };
  }

  const [user1Id, user2Id] = [fromUserId, toUserId].sort();

  const existing = await prisma.match.findUnique({
    where: { user1Id_user2Id: { user1Id, user2Id } },
  });

  if (existing) {
    return { created: false, matchId: existing.id };
  }

  const match = await prisma.match.create({
    data: { user1Id, user2Id },
  });

  return { created: true, matchId: match.id };
}

export function getOtherUserId(
  match: { user1Id: string; user2Id: string },
  currentUserId: string
): string {
  return match.user1Id === currentUserId ? match.user2Id : match.user1Id;
}
