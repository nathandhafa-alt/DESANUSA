import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { findPage } from "@/dashboard/registry";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_LABEL } from "@/utils/roles";

/**
 * Role-based route protection (frontend demonstration only): a page renders only when it
 * belongs to the signed-in role's menu. Real authorization must be enforced by the backend.
 */
export function PageGate({ page, id }: { page: string; id?: string }) {
  const { user } = useAuth();
  if (!user) return null;
  const item = findPage(user.role, page);
  if (!item || (id !== undefined && !item.detail)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Halaman tidak tersedia untuk peran Anda"
        description={`Akun ${ROLE_LABEL[user.role]} tidak memiliki akses ke halaman ini.`}
        action={<Button asChild><Link to="/dashboard">Kembali ke dashboard</Link></Button>}
      />
    );
  }
  if (id !== undefined && item.detail) {
    const Detail = item.detail;
    return <Detail key={id} id={id} />;
  }
  const Page = item.component;
  return <Page key={page} />;
}
