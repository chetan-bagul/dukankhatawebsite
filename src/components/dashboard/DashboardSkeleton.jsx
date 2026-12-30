// Approximate the dashboard layout during loading to reduce jumps when values arrive.

import Card from "../ui/Card";
import Skeleton from "../ui/Skeleton";

const DashboardSkeleton = ({ message = "Loading dashboard..." }) => {
  return (
    <div role="status">
      <span className="sr-only">{message}</span>

      <div
        className="
                grid grid-cols-1 gap-4
                min-[380px]:grid-cols-2
                lg:grid-cols-4
            "
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index}>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />

              <Skeleton className="size-10 rounded-lg" />
            </div>

            <Skeleton className="mt-4 h-8 w-28" />

            <Skeleton className="mt-3 h-3 w-20" />
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <Skeleton className="h-5 w-40" />

        <Skeleton className="mt-5 h-52 w-full" />
      </Card>
    </div>
  );
};

export default DashboardSkeleton;
