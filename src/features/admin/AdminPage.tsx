import { useState } from "react";
import { CalendarRange, FileText, ShieldCheck, UsersRound } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { PageHeading } from "../../components/PageHeading";
import { QuestionManagement } from "./QuestionManagement";
import { UsersManagement } from "./UsersManagement";
import { WeeksManagement } from "./WeeksManagement";

type AdminSection = "weeks" | "questions" | "users";

const sections: { id: AdminSection; label: string; icon: typeof CalendarRange }[] = [
  { id: "weeks", label: "Weeks", icon: CalendarRange },
  { id: "questions", label: "Questions", icon: FileText },
  { id: "users", label: "Users", icon: UsersRound },
];

export function AdminPage() {
  const [section, setSection] = useState<AdminSection>("weeks");

  return (
    <div className="page-content admin-page">
      <PageHeading
        title="Admin"
        description="Manage competition weeks, question content, and student access."
        actions={
          <Badge tone="warning">
            <ShieldCheck size={13} /> Admin
          </Badge>
        }
      />
      <div className="admin-layout">
        <nav className="admin-section-nav" aria-label="Admin sections">
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-section-link${section === id ? " active" : ""}`}
              aria-current={section === id ? "page" : undefined}
              onClick={() => setSection(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
          <p className="admin-nav-note">
            Changes are written to Firestore and checked by Security Rules.
          </p>
        </nav>
        <div className="admin-section-content" key={section}>
          {section === "weeks" && <WeeksManagement />}
          {section === "questions" && <QuestionManagement />}
          {section === "users" && <UsersManagement />}
        </div>
      </div>
    </div>
  );
}
