import { Sidebar } from "@/components/layout/sidebar";

// Note: this folder is still named "(protected)" from when it had a login
// gate in front of it. Route groups like this don't affect the URL either
// way, so the name is just cosmetic now -- left as-is to avoid moving
// files/changing import paths for no functional reason.
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}
