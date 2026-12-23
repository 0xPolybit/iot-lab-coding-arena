import { CheckIcon, XIcon } from "@phosphor-icons/react";
import type { Submission } from "../types/models";

/** A saved verdict as an icon and a plain word, such as "Wrong answer". */
export function SubmissionStatus({ status }: { status: Submission["status"] }) {
  const accepted = status === "ACCEPTED";
  const words = status.toLowerCase().replaceAll("_", " ");
  const StatusIcon = accepted ? CheckIcon : XIcon;
  return (
    <span className={`submission-status${accepted ? " is-accepted" : ""}`}>
      {status !== "local" && <StatusIcon size={13} aria-hidden="true" />}
      {words.charAt(0).toUpperCase() + words.slice(1)}
    </span>
  );
}
