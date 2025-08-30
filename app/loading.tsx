import Spinner from "@/components/reusable/Spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner size={64} label="Loading content…" />
    </div>
  );
}
