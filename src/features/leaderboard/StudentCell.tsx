import { Link } from "react-router-dom";
import { DitherAvatar } from "../../components/DitherAvatar";
import { Badge } from "../../components/ui/Badge";

export function StudentCell({
  uid,
  name,
  photoURL,
  isCurrentUser,
}: {
  uid: string;
  name: string;
  photoURL: string | null;
  isCurrentUser: boolean;
}) {
  return (
    <span className="leaderboard-student" role="cell">
      {photoURL ? (
        <img src={photoURL} alt="" loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <DitherAvatar name={name} />
      )}
      <Link to={`/profile/${uid}`} aria-label={`View profile for ${name}`}>
        {name}
      </Link>
      {isCurrentUser && <Badge tone="inverse">You</Badge>}
    </span>
  );
}
