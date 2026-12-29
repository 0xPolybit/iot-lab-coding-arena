import { Link, type LinkProps, useLocation } from "react-router-dom";
import { CodeIcon } from "@phosphor-icons/react";
import { ButtonAnchor } from "../components/ui/Button";
import { desktopProblemUrl } from "./desktopProblemUrl";

import { requestDesktopProblem } from "./useDesktopProblemNavigation";

const desktopDownloads = "https://github.com/0xPolybit/iot-lab-coding-arena/releases/latest";

export function ProblemLink({ to, ...props }: Omit<LinkProps, "to" | "onClick"> & { to: string }) {
  return (
    <Link
      {...props}
      to={to}
      onClick={(event) => {
        if (
          !event.defaultPrevented &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey &&
          event.button === 0 &&
          (!props.target || props.target === "_self")
        ) {
          requestDesktopProblem(to);
        }
      }}
    />
  );
}

export function DesktopProblemHandoff() {
  const { pathname } = useLocation();
  const url = desktopProblemUrl(pathname);
  if (!url) return null;

  return (
    <section
      className="bootstrap-status-panel mx-auto my-12 text-center"
      aria-labelledby="desktop-problem-title"
    >
      <div className="route-error-icon">
        <CodeIcon size={17} />
      </div>
      <h1 id="desktop-problem-title">Solve in the desktop app</h1>
      <p>If the problem didn’t open, install or update the desktop app, then try again.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <ButtonAnchor variant="primary" href={url}>
          Open desktop app
        </ButtonAnchor>
        <ButtonAnchor href={desktopDownloads} target="_blank" rel="noreferrer">
          Download app
        </ButtonAnchor>
        <Link className="text-action self-center px-2" to="/questions">
          Problems Bank
        </Link>
      </div>
    </section>
  );
}
