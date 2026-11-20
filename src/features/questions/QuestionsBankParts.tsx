import { useState } from "react";

/** The company logo, or its first letter when there is no logo or the logo fails to load. */
export function CompanyLogo({
  company,
  logoUrl,
  className,
  alt = "",
}: {
  company: string;
  logoUrl: string | null;
  className?: string;
  alt?: string;
}) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  if (logoUrl && logoUrl !== failedLogoUrl) {
    return (
      <img
        className={className}
        src={logoUrl}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailedLogoUrl(logoUrl)}
      />
    );
  }
  return (
    <span className={className} aria-hidden="true">
      {company.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Hero-sized mark for a company page. Logos keep their own colours. */
export function CompanyMark({ company, logoUrl }: { company: string; logoUrl: string | null }) {
  return (
    <div className="competition-company-mark" role="img" aria-label={`${company} logo`}>
      <CompanyLogo company={company} logoUrl={logoUrl} />
    </div>
  );
}

/** Bare logo for the company sheet header: no card, border, background or padding. */
export function CompanyHeroLogo({ company, logoUrl }: { company: string; logoUrl: string | null }) {
  return (
    <CompanyLogo
      company={company}
      logoUrl={logoUrl}
      className="competition-hero-logo"
      alt={`${company} logo`}
    />
  );
}

/** Card-sized mark. The card's company name carries the meaning, so the mark is decorative. */
export function CompanyResultMark({
  company,
  logoUrl,
}: {
  company: string;
  logoUrl: string | null;
}) {
  return (
    <span className="company-sheet-result-mark" aria-hidden="true">
      <CompanyLogo company={company} logoUrl={logoUrl} />
    </span>
  );
}

export function SheetSkeleton({ label }: { label: string }) {
  return (
    <div className="weekly-skeleton" role="status" aria-label={label}>
      <div className="weekly-skeleton-hero" />
      <div className="weekly-skeleton-row" />
      <div className="weekly-skeleton-row" />
      <div className="weekly-skeleton-row" />
    </div>
  );
}
