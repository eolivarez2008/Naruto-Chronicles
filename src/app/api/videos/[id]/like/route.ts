import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import type { VideoLikeResponse } from "@/types/videos";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: videoId } = await params;
  if (!videoId) {
    return NextResponse.json({ error: "Missing video ID" }, { status: 400 });
  }

  try {
    const video = await prisma.video.findUnique({ where: { id: videoId } });
    if (!video)
      return NextResponse.json({ error: "Video not found" }, { status: 404 });

    const { liked, finalLikesCount } = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.videoLike.findUnique({
          where: { videoId_userId: { videoId, userId } },
        });

        let liked: boolean;
        if (existing) {
          await tx.videoLike.delete({ where: { id: existing.id } });
          liked = false;
        } else {
          await tx.videoLike.create({
            data: { videoId, userId, ipHash: `auth_${userId}` },
          });
          liked = true;
        }

        const finalLikesCount = await tx.videoLike.count({
          where: { videoId },
        });
        await tx.video.update({
          where: { id: videoId },
          data: { likesCount: finalLikesCount },
        });
        return { liked, finalLikesCount };
      },
    );

    const response: VideoLikeResponse = { liked, likesCount: finalLikesCount };
    return NextResponse.json(response);
  } catch (err) {
    console.error("Like API error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
