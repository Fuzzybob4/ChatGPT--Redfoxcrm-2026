"use client";

import { useEffect, useState } from "react";
import { Video } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { InstallVideoList, type InstallVideo } from "@/components/field/install-videos";
import { listCustomerVideos } from "@/app/(crm)/customers/video-actions";

/** Install walkthrough videos the crew recorded at this customer's house. */
export function CustomerVideosCard({ customerId }: { customerId: string }) {
  const [videos, setVideos] = useState<InstallVideo[] | null>(null);
  useEffect(() => {
    listCustomerVideos(customerId).then(setVideos).catch(() => setVideos([]));
  }, [customerId]);
  if (!videos?.length) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Video className="size-4 text-muted-foreground" /> Install videos</CardTitle>
        <CardDescription>Walkthroughs from the crew: where power starts, how the runs go.</CardDescription>
      </CardHeader>
      <CardContent>
        <InstallVideoList videos={videos} canDelete />
      </CardContent>
    </Card>
  );
}
