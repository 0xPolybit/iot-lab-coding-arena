import { getDoc } from "firebase/firestore";
import { parseAppVersion } from "../lib/appVersion";
import { withFirestoreTimeout } from "../lib/async";
import { releaseDocument } from "./collections";

/**
 * Reads the latest published version from system/release, which the owner sets in the Firebase
 * console. Clients never write it. The result has no leading "v", matching the app's own version
 * format.
 */
export async function getLatestReleaseVersion(): Promise<string> {
  const snapshot = await withFirestoreTimeout(
    getDoc(releaseDocument()),
    "Checking the latest published version",
  );
  const data = snapshot.data();
  if (!data) throw new Error("The system/release document does not exist.");
  if (typeof data.version !== "string") {
    throw new Error("The system/release document has no string version field.");
  }
  const version = data.version.trim();
  if (parseAppVersion(version) === null) {
    throw new Error(`The system/release version "${version}" is not a semantic version.`);
  }
  return version.replace(/^v/, "");
}
