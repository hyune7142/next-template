// import { redirect } from "next/navigation";

// import { getSession } from "@/shared/lib/session";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  // 나중에 인증 붙여야하네
  // const session = await getSession();

  // if (!session) redirect("/login");

  return <>{children}</>;
}
