import type { Metadata } from "next";
import { Suspense } from "react";
import { cache } from "react";
import { z } from "zod";
import { caller } from "@/trpc/server";
import { RoastContent } from "./_components/roast-content";
import { RoastContentSkeleton } from "./_components/roast-content.skeleton";

export const getSubmissionData = cache((id: string) =>
  caller.submissions.getById({ id }),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) {
    return { title: "roast results | devroast" };
  }

  try {
    const { submission } = await getSubmissionData(id);
    return {
      title: `score ${parseFloat(submission.score)}/10 | devroast`,
      description: submission.roast_text
        ? submission.roast_text.slice(0, 160)
        : "Your code has been roasted.",
      openGraph: {
        images: [{ url: `/api/og/${id}`, width: 1200, height: 630 }],
      },
    };
  } catch {
    return {
      title: "roast results | devroast",
      description: "Your code has been roasted.",
    };
  }
}

export default function RoastResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<RoastContentSkeleton />}>
      <RoastContent params={params} />
    </Suspense>
  );
}
