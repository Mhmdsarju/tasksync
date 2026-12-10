import { LoaderCircle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
export function Loading() {
  return (
    <div className="state" role="status">
      <LoaderCircle className="animate-spin" /> Loading…
    </div>
  );
}
export function Empty({ message = "No tasks found." }: { message?: string }) {
  return (
    <div className="state">
      <Inbox size={32} />
      {message}
    </div>
  );
}
export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="state" role="alert">
      <p>{message}</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
