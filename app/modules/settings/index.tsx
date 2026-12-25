import { useAuth } from "@operonstudio/auth";
import { Plus } from "@operonstudio/icons";
import {
  Badge,
  Button,
  ConfirmModal,
  CopyValue,
  DataTable,
  ErrorState,
  Field,
  formatDate,
  Input,
  LoadingRows,
  Modal,
  PageBody,
  Panel,
  PanelRow,
  Select,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { getPageContentOptions } from "#/common/api/content-api";
import { queryKeys } from "#/common/api/query-keys";
import { useActiveScope } from "#/common/use-active-scope";
import { Page } from "#/components/page";
import { useCan } from "#/modules/workspace/hooks";
import {
  InvitationConfirmModal,
  useInvitationToken,
} from "./InvitationConfirmModal";
import * as classes from "./style";
import {
  createInvitationOptions,
  getInvitationsOptions,
  getWorkspaceMembersOptions,
  getWorkspaceOptions,
  type Invitation,
  revokeInvitationOptions,
} from "./team/api";

const ROLES = [
  { value: "editor", label: "Editor, can change content and rules" },
  { value: "viewer", label: "Viewer, can only look" },
  { value: "owner", label: "Owner, can do everything" },
];

const roleName = (role: string) =>
  (role || "editor").replace(/^\w/, (letter) => letter.toUpperCase());

export const SettingsPage = () => {
  const { workspaceId } = useActiveScope();
  const { user } = useAuth();
  const can = useCan();
  const queryClient = useQueryClient();
  const { data: copy } = useQuery(getPageContentOptions("settings"));
  const { data: workspace } = useQuery(getWorkspaceOptions(workspaceId));
  const members = useQuery(getWorkspaceMembersOptions());
  const invitations = useQuery(getInvitationsOptions());
  const [isInviting, setIsInviting] = useState(false);
  const [revoking, setRevoking] = useState<Invitation | null>(null);
  const [token, clearToken] = useInvitationToken();

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.invitations(workspaceId),
    });

  const invite = useMutation({
    ...createInvitationOptions,
    onSuccess: (invitation) => {
      refresh();
      setIsInviting(false);
      toast.success(`Invitation sent to ${invitation.email}`);
    },
    onError: (err: Error) =>
      toast.error(err.message || "The invitation was not sent. Try again."),
  });

  const revoke = useMutation({
    ...revokeInvitationOptions,
    onSuccess: refresh,
    onError: () => toast.error("The invitation was not revoked. Try again."),
  });

  const pending = (invitations.data ?? []).filter(
    (invitation) => invitation.status === "pending",
  );

  return (
    <Page
      copy="settings"
      crumbs={[{ label: "Settings" }]}
      actions={
        can("owner") && (
          <Button
            size="sm"
            startIcon={<Plus size={16} />}
            onClick={() => setIsInviting(true)}
          >
            Invite
          </Button>
        )
      }
    >
      <InvitationConfirmModal token={token} onClose={clearToken} />
      <PageBody intro={copy?.page.subtitle}>
        <Panel title="Workspace">
          <PanelRow label="Name" value={workspace?.name ?? ""} />
          <PanelRow
            label="Workspace ID"
            value={<CopyValue value={workspaceId} label="workspace ID" />}
          />
        </Panel>

        <section {...classes.sectionStyle}>
          <h2 {...classes.headingStyle}>People</h2>
          {members.isError ? (
            <ErrorState onRetry={() => members.refetch()} />
          ) : members.isPending ? (
            <LoadingRows rows={2} />
          ) : (
            <DataTable
              label="People"
              rows={members.data}
              rowKey={(member) => member.id || member.userId}
              columns={[
                {
                  key: "name",
                  header: "Name",
                  cell: (member) => (
                    <span {...classes.personStyle}>
                      {member.name || member.email}
                      {member.userId === user?.id && (
                        <Badge color="neutral">You</Badge>
                      )}
                    </span>
                  ),
                },
                {
                  key: "email",
                  header: "Email",
                  cell: (member) => member.email,
                },
                {
                  key: "role",
                  header: "Role",
                  cell: (member) => roleName(member.role),
                },
              ]}
            />
          )}
        </section>

        {(invitations.isError || pending.length > 0) && (
          <section {...classes.sectionStyle}>
            <h2 {...classes.headingStyle}>Waiting for an answer</h2>
            {invitations.isError ? (
              <ErrorState onRetry={() => invitations.refetch()} />
            ) : (
              <DataTable
                label="Invitations"
                rows={pending}
                rowKey={(invitation) => invitation.id}
                columns={[
                  {
                    key: "email",
                    header: "Email",
                    cell: (invitation) => invitation.email,
                  },
                  {
                    key: "role",
                    header: "Role",
                    cell: (invitation) => roleName(invitation.role),
                  },
                  {
                    key: "expires",
                    header: "Expires",
                    cell: (invitation) => formatDate(invitation.expiresAt),
                  },
                  {
                    key: "actions",
                    header: "",
                    align: "right",
                    cell: (invitation) =>
                      can("owner") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Revoke the invitation to ${invitation.email}`}
                          onClick={() => setRevoking(invitation)}
                        >
                          Revoke
                        </Button>
                      ),
                  },
                ]}
              />
            )}
          </section>
        )}
      </PageBody>

      {isInviting && (
        <InviteForm
          ownEmail={user?.email}
          isSending={invite.isPending}
          onClose={() => setIsInviting(false)}
          onSend={(invitation) => invite.mutate(invitation)}
        />
      )}
      <ConfirmModal
        isOpen={revoking !== null}
        onClose={() => setRevoking(null)}
        onConfirm={() => revoking && revoke.mutate(revoking.id)}
        title="Revoke this invitation?"
        message={`The link sent to ${revoking?.email} stops working.`}
        confirmText="Revoke"
        isDestructive
      />
    </Page>
  );
};

function InviteForm({
  ownEmail,
  isSending,
  onClose,
  onSend,
}: {
  ownEmail?: string;
  isSending: boolean;
  onClose: () => void;
  onSend: (invitation: { email: string; role: string }) => void;
}) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === ownEmail?.toLowerCase()) {
      toast.error("You are already in this workspace.");
      return;
    }
    onSend({ email: email.trim(), role });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      title="Invite someone"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="invite-form"
            disabled={!email.trim()}
            loading={isSending}
          >
            Send invitation
          </Button>
        </>
      }
    >
      <form
        id="invite-form"
        onSubmit={submit}
        style={{ display: "grid", gap: 16 }}
      >
        <Field label="Email" htmlFor="invite-email" required>
          <Input
            id="invite-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
            autoFocus
          />
        </Field>
        <Field label="Role" htmlFor="invite-role">
          <Select
            id="invite-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            options={ROLES}
          />
        </Field>
      </form>
    </Modal>
  );
}
