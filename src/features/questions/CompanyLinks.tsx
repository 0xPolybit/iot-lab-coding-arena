import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useToast } from "../../components/toastContext";
import { companyLinkGroups } from "../../data/companyLinks.js";

/** Learning roadmaps and hiring pages for the company, opened in the default browser. */
export function CompanyLinks({ sheetId }: { sheetId: string }) {
  const { pushToast } = useToast();
  const groups = companyLinkGroups(sheetId);
  if (groups.length === 0) return null;

  return (
    <div className="company-links">
      {groups.map((group) => (
        <nav key={group.label} aria-label={group.label}>
          <span aria-hidden="true">{group.label}</span>
          {group.links.map(({ title, url }) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noreferrer"
              title={url}
              onClick={(event) => {
                if (!isTauri()) return;
                event.preventDefault();
                void openUrl(url).catch(() =>
                  pushToast({
                    title: "Could not open the link",
                    message: "Check that a default browser is set, then try again.",
                    tone: "error",
                  }),
                );
              }}
            >
              {title}
              <ArrowUpRightIcon size={12} aria-hidden="true" />
            </a>
          ))}
        </nav>
      ))}
    </div>
  );
}
