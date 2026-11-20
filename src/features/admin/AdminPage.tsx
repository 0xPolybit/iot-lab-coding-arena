import { ShieldCheck } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { UsersManagement } from "./UsersManagement";

export function AdminPage() {
  return (
    <div className="page-content admin-page">
      <div className="page-toolbar">
        <Badge tone="strong">
          <ShieldCheck size={13} /> Admin
        </Badge>
      </div>
      <div className="admin-layout">
        <p className="admin-nav-note">
          Administrative writes are protected by Firestore Security Rules.
        </p>
        <div className="admin-section-content">
          <UsersManagement />
        </div>
      </div>
    </div>
  );
}
