import PageHeader from "@/components/PageHeader";
import OfficerReviewQueue from "@/components/OfficerReviewQueue";

export default function ReviewPage() {
  return (
    <>
      <PageHeader eyebrow="Human Review" title="Officer review queue" description="Live AI incidents from the traffic map and uploaded-video monitor appear here for officer assessment." />
      <OfficerReviewQueue />
    </>
  );
}
