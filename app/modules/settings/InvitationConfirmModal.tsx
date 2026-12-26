import { useAuth } from "@operonstudio/auth";
import { Button, errorText, LoadingRows, Modal, toast } from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { queryKeys } from "#/common/api/query-keys";
import { HOMEPAGE_URL } from "#/common/consoles";
import {
  acceptInvitationOptions,
  getInvitationInfoOptions,
  getWorkspaceOptions,
} from "#/modules/settings/team/api";
import * as classes from "./style";

interface InvitationConfirmModalProps {
  /** The `?token=` value from the URL; when null the modal stays closed. */
  token: string | null;
  /** Fired after the user accepts, dismisses, or resolves a mismatch. */
  onClose: () => void;
}

/**
 * Asks before joining. Accepting on arrival would let any signed-in person
 * claim any invitation link they happened to click.
 */
export function InvitationConfirmModal({
  token,
  onClose,
}: InvitationConfirmModalProps) {
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();

  const {
    data: info,
    isLoading,
    isError,
    error,
  } = useQuery(getInvitationInfoOptions(token));

  const inviteWorkspace = useQuery(
    getWorkspaceOptions(info?.workspaceId ?? ""),
  );

  const acceptMutation = useMutation({
    ...acceptInvitationOptions,
    onSuccess: (res: { message: string; status?: string }) => {
      const alreadyMember = res?.status === "already_member";
      // Joining changes which workspaces the user can see, and the roster of
      // the one they just joined.
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces() });
      if (info?.workspaceId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.workspace(info.workspaceId),
        });
      }
      toast.success(
        alreadyMember
          ? "You are already a member of this workspace."
          : "Successfully joined workspace!",
      );
      handleDismiss();
    },
    onError: (err: Error) => {
      toast.error(errorText(err, "Failed to accept invitation."));
    },
  });

  const handleDismiss = () => {
    // Strip `?token=` from the URL so a refresh doesn't re-open the modal.
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      window.history.replaceState(
        {},
        document.title,
        url.pathname + url.search,
      );
    }
    onClose();
  };

  const status = useMemo<
    "loading" | "invalid" | "match" | "mismatch" | "no-user"
  >(() => {
    if (!token) return "invalid";
    if (isLoading) return "loading";
    if (isError || !info) return "invalid";
    if (info.expired || info.status !== "pending") return "invalid";
    if (!user?.email) return "no-user";
    return info.email.toLowerCase() === user.email.toLowerCase()
      ? "match"
      : "mismatch";
  }, [token, isLoading, isError, info, user?.email]);

  if (!token) return null;

  const switchAccount = async () => {
    try {
      await logout();
    } finally {
      const next = encodeURIComponent(window.location.href);
      window.location.href = `${HOMEPAGE_URL}/login?next=${next}`;
    }
  };

  return (
    <Modal
      isOpen
      onClose={handleDismiss}
      title={status === "invalid" ? "This link no longer works" : "Invitation"}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={handleDismiss}>
            {status === "match" ? "Not now" : "Close"}
          </Button>
          {status === "match" && (
            <Button
              loading={acceptMutation.isPending}
              onClick={() => acceptMutation.mutate(token)}
            >
              Join workspace
            </Button>
          )}
          {status === "mismatch" && (
            <Button onClick={switchAccount}>Switch account</Button>
          )}
        </>
      }
    >
      {status === "loading" && <LoadingRows rows={1} />}
      {status === "invalid" && (
        <p {...classes.messageStyle}>
          {(error as { message?: string })?.message ??
            "It expired, was revoked, or was already used. Ask the workspace owner for a new one."}
        </p>
      )}
      {status === "no-user" && (
        <p {...classes.messageStyle}>Sign in to accept this invitation.</p>
      )}
      {status === "match" && info && (
        <p {...classes.messageStyle}>
          You were invited to join{" "}
          <strong>{inviteWorkspace.data?.name ?? "a workspace"}</strong> as{" "}
          {info.role}.
        </p>
      )}
      {status === "mismatch" && info && (
        <p {...classes.messageStyle}>
          This was sent to <strong>{info.email}</strong>, and you are signed in
          as <strong>{user?.email}</strong>. Switch account to accept it.
        </p>
      )}
    </Modal>
  );
}

/**
 * Convenience hook: reads the `token` from the current URL search params and
 * keeps it in state so consumers can drive a modal open/close cycle. Returns
 * both the token and a setter that clears it.
 */
export function useInvitationToken(): [string | null, () => void] {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = new URLSearchParams(window.location.search).get("token");
    if (t) setToken(t);
  }, []);

  return [token, () => setToken(null)];
}
