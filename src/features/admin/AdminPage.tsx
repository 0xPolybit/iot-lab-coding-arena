import { useRef, useState, type KeyboardEvent } from "react";
import { Building2, FileText, ShieldCheck, UsersRound } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { PageHeading } from "../../components/PageHeading";
import { QuestionManagement } from "./QuestionManagement";
import { UsersManagement } from "./UsersManagement";
import { WeeksManagement } from "./WeeksManagement";

type AdminSection = "weeks" | "questions" | "users";

const sections: { id: AdminSection; label: string; icon: typeof Building2 }[] = [
  { id: "weeks", label: "Company sheets", icon: Building2 },
  { id: "questions", label: "Questions", icon: FileText },
  { id: "users", label: "Users", icon: UsersRound },
];

export function AdminPage() {
  const [section, setSection] = useState<AdminSection>("weeks");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % sections.length
        : event.key === "ArrowLeft"
          ? (index - 1 + sections.length) % sections.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? sections.length - 1
              : null;
    if (nextIndex === null) return;
    event.preventDefault();
    setSection(sections[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="page-content admin-page">
      <PageHeading
        title="Admin"
        description="Manage company interview sheets, question content, and student access."
        actions={
          <Badge tone="warning">
            <ShieldCheck size={13} /> Admin
          </Badge>
        }
      />
      <div className="admin-layout">
        <div className="admin-nav-row">
          <nav className="admin-tabs" role="tablist" aria-label="Admin sections">
            {sections.map(({ id, label, icon: Icon }, index) => (
              <button
                key={id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`admin-tab-${id}`}
                type="button"
                role="tab"
                className={`admin-tab${section === id ? " active" : ""}`}
                aria-selected={section === id}
                aria-controls="admin-section-panel"
                tabIndex={section === id ? 0 : -1}
                onClick={() => setSection(id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <p className="admin-nav-note">
            Administrative writes are protected by Firestore Security Rules.
          </p>
        </div>
        <div
          className="admin-section-content"
          id="admin-section-panel"
          role="tabpanel"
          aria-labelledby={`admin-tab-${section}`}
          tabIndex={0}
          key={section}
        >
          {section === "weeks" && <WeeksManagement />}
          {section === "questions" && <QuestionManagement />}
          {section === "users" && <UsersManagement />}
        </div>
      </div>
    </div>
  );
}
