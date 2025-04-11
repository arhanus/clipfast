import { Progress } from "@/components/ui/progress";

interface LoadingProps {
  progress: number;
  status: string;
}

export default function Loading({ progress, status }: LoadingProps) {

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm z-50">
      <div className="bg-background border border-primary p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-full">
          <p className="text-center text-muted-foreground">
            {status}
          </p>
          </div>
          <div className="w-full mt-4">
            <Progress value={progress} className="h-2" />
            <p className="mt-2 text-sm text-center text-muted-foreground">
              {progress}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}