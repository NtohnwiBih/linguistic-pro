import { UserDetailView } from "@/components/admin/views/user-detail";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Learner profile",
  "Profile, progress, activity and subscription for one learner.",
);

type Props = { params: Promise<{ userId: string }> };

export default async function Page({ params }: Props) {
  const { userId } = await params;
  return <UserDetailView userId={userId} />;
}
