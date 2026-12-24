import { CheckIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { BrandLogo } from "../../components/BrandLogo";

/** The signed-out frame: a form column beside an abstract picture of an accepted solution. */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="auth-screen">
      <section className="auth-form" aria-labelledby="auth-title">
        <BrandLogo />
        <h1 id="auth-title">{title}</h1>
        {children}
      </section>
      <div className="auth-art" aria-hidden="true">
        <div className="auth-art-scene">
          <svg viewBox="0 0 640 420">
            <g className="auth-art-back">
              <rect x="20" y="70" width="200" height="250" rx="14" />
              <rect x="420" y="70" width="200" height="250" rx="14" />
            </g>
            <rect className="auth-art-window" x="150" y="30" width="340" height="330" rx="18" />
            <g className="auth-art-code">
              <rect x="186" y="70" width="120" height="10" rx="5" />
              <rect x="210" y="98" width="180" height="10" rx="5" />
              <rect x="234" y="126" width="132" height="10" rx="5" />
              <rect x="234" y="154" width="196" height="10" rx="5" />
              <rect x="210" y="182" width="92" height="10" rx="5" />
              <rect x="186" y="210" width="150" height="10" rx="5" />
            </g>
            <g className="auth-art-cases">
              <rect x="186" y="240" width="80" height="54" rx="10" />
              <rect x="280" y="240" width="80" height="54" rx="10" />
              <rect x="374" y="240" width="80" height="54" rx="10" />
            </g>
          </svg>
          <span className="auth-art-verdict">
            <CheckIcon size="50%" weight="bold" />
          </span>
        </div>
      </div>
    </main>
  );
}
