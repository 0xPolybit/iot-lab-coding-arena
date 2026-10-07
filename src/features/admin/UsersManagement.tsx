import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorState } from "../../components/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { assignUserRole, listAdminUsers } from "../../firebase/admin";
import type { UserRole } from "../../types/models";

export function UsersManagement() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const usersQuery = useQuery({ queryKey: ["admin-users"], queryFn: listAdminUsers });
  const roleMutation = useMutation({
    mutationFn: ({ uid, role }: { uid: string; role: UserRole }) => assignUserRole(uid, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
  });
  const matches = (usersQuery.data ?? []).filter((candidate) =>
    `${candidate.displayName} ${candidate.email}`.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <section className="admin-form-section" aria-labelledby="users-title">
      <div className="admin-form-heading">
        <div>
          <h2 id="users-title">Users</h2>
          <p>Assign guest, member, and administrator access for verified KIIT accounts.</p>
        </div>
      </div>
      {usersQuery.isError && (
        <ErrorState error={usersQuery.error} retry={() => void usersQuery.refetch()} />
      )}
      <div className="roles-filter">
        <label htmlFor="role-filter">Find a student</label>
        <input
          id="role-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Name or @kiit.ac.in email"
        />
      </div>
      {usersQuery.isPending ? (
        <div className="loading-row" role="status">
          <span className="context-signal" /> Loading student profiles…
        </div>
      ) : matches.length === 0 ? (
        <p className="roles-empty">No matching student profiles.</p>
      ) : (
        <div className="roles-table">
          <div className="roles-row roles-table-header">
            <span>Student</span>
            <span>Role</span>
            <span>Assignment</span>
          </div>
          {matches.map((student) => (
            <div className="roles-row" key={student.uid}>
              <div className="role-student">
                <strong>{student.displayName}</strong>
                <span>{student.email}</span>
              </div>
              <Badge
                tone={
                  student.role === "admin"
                    ? "warning"
                    : student.role === "member"
                      ? "signal"
                      : "quiet"
                }
              >
                {student.role}
              </Badge>
              <select
                aria-label={`Role for ${student.displayName}`}
                value={student.role}
                disabled={roleMutation.isPending}
                onChange={(event) =>
                  roleMutation.mutate({ uid: student.uid, role: event.target.value as UserRole })
                }
              >
                <option value="guest">Guest</option>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      )}
      {roleMutation.isError && (
        <p className="admin-form-error" role="alert">
          {roleMutation.error.message}
        </p>
      )}
      {roleMutation.isSuccess && (
        <p className="admin-form-success" role="status">
          Role assignment saved.
        </p>
      )}
    </section>
  );
}
