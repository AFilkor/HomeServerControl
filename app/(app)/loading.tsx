import { Card, CardContent, CardHeader, CardSubtitle, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Loading dashboard</CardTitle>
            <CardSubtitle>Preparing live metrics and container state.</CardSubtitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </CardContent>
        </Card>
        <div className="grid gap-4">
          <Skeleton className="h-56" />
          <Skeleton className="h-40" />
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <Skeleton className="h-[34rem]" />
        <div className="space-y-4">
          <Skeleton className="h-56" />
          <Skeleton className="h-48" />
          <Skeleton className="h-40" />
        </div>
      </div>
    </div>
  );
}
