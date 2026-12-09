import { SiteShellFrame } from "@/components/layout/SiteShellFrame";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteShellFrame>{children}</SiteShellFrame>;
}
