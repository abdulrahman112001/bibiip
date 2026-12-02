import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getContent } from "@/lib/getContent";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/admin/login");

  async function logoutAction() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  // لوجو لوحة التحكم من "هوية البراند" في الأدمن (فاضي = الحرف ب)
  const brand = await getContent("brand");

  return (
    <AdminShell email={session.user?.email} onLogout={logoutAction} adminLogo={brand.adminLogo}>
      {children}
    </AdminShell>
  );
}
