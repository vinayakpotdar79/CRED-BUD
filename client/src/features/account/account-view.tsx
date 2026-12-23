"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { ApiError, Loading } from "@/components/shared/api-state";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isTrackingOff, setTrackingOff, track, trackingConfigured } from "@/lib/analytics";
import { api } from "@/lib/api";
import { useAppData } from "@/lib/app-data";

function CredentialsForm({ action, mode, onDone }: { action: string; mode: "register" | "login"; onDone: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const field = "h-12 rounded-xl px-3.5 text-base md:text-base";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(`/api/auth/${mode}`, { body: { email, password } });
      await onDone();
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mt-5 grid gap-4">
      <Label className="grid gap-1.5">
        Email
        <Input type="email" required autoComplete="email" value={email} className={field} onChange={(e) => setEmail(e.target.value)} />
      </Label>
      <Label className="grid gap-1.5">
        Password
        <Input
          type="password"
          required
          minLength={8}
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          value={password}
          className={field}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Label>
      {mode === "register" && <p className="text-sm text-muted-foreground">At least 8 characters. We can&apos;t reset a forgotten password yet, so keep it safe.</p>}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} size="xl">
        {busy ? "One moment…" : action}
      </Button>
    </form>
  );
}

function TrackingChoice() {
  const [, refresh] = useState(0);
  const off = useSyncExternalStore(() => () => {}, isTrackingOff, () => false);
  if (!trackingConfigured) return null;
  return (
    <Label className="mt-4 flex items-start gap-3 text-base font-normal">
      <Checkbox
        className="mt-0.5 size-5"
        checked={!off}
        onCheckedChange={(checked) => {
          void setTrackingOff(checked !== true);
          refresh((n) => n + 1);
        }}
      />
      Help improve the app by sharing which screens I use. Text and numbers on screen are hidden from recordings.
    </Label>
  );
}

export function AccountView() {
  const router = useRouter();
  const { status, email, hasOwn, reload, showOwn } = useAppData();
  const [confirming, setConfirming] = useState(false);

  async function run(request: Promise<unknown>, message: string, goTo: string) {
    try {
      await request;
      await reload();
      setConfirming(false);
      toast.success(message);
      router.push(goTo);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="wrap pt-6 lg:pt-10">
      <h1 className="mb-8 text-3xl font-bold sm:text-4xl">Account</h1>
      {status === "loading" && <Loading />}
      {status === "error" && <ApiError message="Can't reach the server. Wait a moment, then try again." onRetry={reload} />}

      {status === "ready" && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {email ? (
            <section className="panel p-6 sm:p-7">
              <h2 className="text-2xl font-bold">Signed in</h2>
              <p className="mt-1 break-all text-muted-foreground">{email}</p>
              <Button variant="outline" size="xl" className="mt-5" onClick={() => run(api("/api/auth/logout", { method: "POST" }), "Signed out", "/")}>
                Sign out
              </Button>
            </section>
          ) : (
            <>
              {hasOwn && (
                <section className="panel p-6 sm:p-7">
                  <h2 className="text-2xl font-bold">Keep your progress</h2>
                  <p className="mt-1 text-muted-foreground">Your numbers are saved on this browser only. Add an email to open them anywhere.</p>
                  <CredentialsForm
                    mode="register"
                    action="Save my account"
                    onDone={async () => {
                      track("account_saved", {});
                      await reload();
                      toast.success("Account saved");
                    }}
                  />
                </section>
              )}
              <section className="panel p-6 sm:p-7">
                <h2 className="text-2xl font-bold">Sign in</h2>
                {hasOwn && <p className="mt-1 text-muted-foreground">Signing in to another account deletes the unsaved numbers on this browser.</p>}
                <CredentialsForm
                  mode="login"
                  action="Sign in"
                  onDone={async () => {
                    showOwn();
                    await reload();
                    router.push("/overview");
                  }}
                />
              </section>
            </>
          )}

          <section className="panel p-6 sm:p-7">
            <h2 className="text-2xl font-bold">Your data</h2>
            <p className="mt-1 text-muted-foreground">We store the numbers you typed, your check-ins and tracked disputes. We never ask for your PAN, card number or bank login, and we do not share your numbers.</p>
            <TrackingChoice />
            {hasOwn &&
              (confirming ? (
                <div role="alert" className="mt-5 rounded-xl border bg-coral-soft p-4">
                  <p className="font-medium">Delete all your numbers, check-ins and disputes? This can&apos;t be undone.</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button size="xl" className="bg-destructive text-white hover:bg-destructive/90" onClick={() => run(api("/api/me", { method: "DELETE" }), "Everything deleted", "/")}>
                      Delete everything
                    </Button>
                    <Button variant="outline" size="xl" onClick={() => setConfirming(false)}>
                      Keep my data
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="destructive" size="xl" className="mt-5" onClick={() => setConfirming(true)}>
                  Delete my data
                </Button>
              ))}
          </section>
        </div>
      )}
    </div>
  );
}
