import { useEffect, useRef, useState } from "react";
import {
	accountClient,
	deleteAccount,
	readAccountCopy,
	writeAccountCopy,
} from "./account-client";
import { accountDeletionAvailable } from "./account-config";
import {
	type AccountCopy,
	previewProgressRestore,
	progressToShare,
} from "./account-progress";
import type { Journey } from "./engine";
import { accountText } from "./content";

export default function AccountProgressPanel({
	journeys,
	restore,
}: {
	journeys: Journey[];
	restore: (journeys: Journey[]) => void;
}) {
	const [signedIn, setSignedIn] = useState<{
		id: string;
		email: string;
	} | null>(null);
	const [email, setEmail] = useState("");
	const [sentTo, setSentTo] = useState("");
	const [code, setCode] = useState("");
	const [cloud, setCloud] = useState<AccountCopy | null | undefined>();
	const [ready, setReady] = useState(false);
	const [busy, setBusy] = useState(false);
	const [status, setStatus] = useState("");
	const [error, setError] = useState("");
	const [showDeletion, setShowDeletion] = useState(false);
	const [deletionText, setDeletionText] = useState("");
	const deletionButton = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		const {
			data: { subscription },
		} = accountClient().auth.onAuthStateChange((event, session) => {
			const user = session?.user;
			setSignedIn(user?.email ? { id: user.id, email: user.email } : null);
			setReady(true);
			if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
				setCloud(undefined);
				setShowDeletion(false);
				setDeletionText("");
			}
		});
		return () => subscription.unsubscribe();
	}, []);

	const localProgress = progressToShare(journeys);
	const localCount = Object.keys(localProgress).length;
	const cloudCount = Object.keys(cloud?.progress ?? {}).length;
	const plan = cloud?.progress
		? previewProgressRestore(journeys, cloud.progress)
		: null;

	async function run(action: () => Promise<void>, failure: string) {
		setBusy(true);
		setStatus("");
		setError("");
		try {
			await action();
		} catch {
			setError(failure);
		} finally {
			setBusy(false);
		}
	}

	async function updateCloud(erase: boolean) {
		if (!signedIn || cloud === undefined) return;
		const progress = erase ? null : localProgress;
		await run(async () => {
			const expected = cloud?.revision ?? null;
			setCloud(undefined);
			const revision = await writeAccountCopy(signedIn.id, expected, progress);
			if (revision === null) {
				setError(accountText.changedElsewhere);
				return;
			}
			setCloud({ revision, progress });
			setStatus(erase ? accountText.erased : accountText.saved);
		}, accountText.writeError);
	}

	async function removeAccount() {
		if (!signedIn || busy || deletionText !== "DELETE") return;
		await run(async () => {
			await deleteAccount(signedIn.id);
			// The server deletion has succeeded. Local sign-out clears the SDK session
			// even if the deleted account can no longer acknowledge sign-out.
			await accountClient()
				.auth.signOut({ scope: "local" })
				.catch(() => undefined);
			setSignedIn(null);
			setCloud(undefined);
			setEmail("");
			setShowDeletion(false);
			setDeletionText("");
			setStatus(accountText.deleteSuccess);
		}, accountText.deleteError);
	}

	return (
		<>
			<p>{accountText.about}</p>
			{!ready && <p>{accountText.checking}</p>}
			{ready && !signedIn && (
				<form
					onSubmit={(event) => {
						event.preventDefault();
						if (sentTo) {
							void run(async () => {
								const { error } = await accountClient().auth.verifyOtp({
									email: sentTo,
									token: code.trim(),
									type: "email",
								});
								if (error) throw error;
								setCode("");
								setSentTo("");
								setStatus(accountText.signedIn);
							}, accountText.codeVerifyError);
						} else {
							const address = email.trim();
							void run(async () => {
								const { error } = await accountClient().auth.signInWithOtp({
									email: address,
								});
								if (error) throw error;
								setSentTo(address);
								setStatus(accountText.codeSent);
							}, accountText.codeSendError);
						}
					}}
				>
					{sentTo ? (
						<>
							<label>
								Email code{" "}
								<input
									type="text"
									inputMode="numeric"
									autoComplete="one-time-code"
									value={code}
									onChange={(event) => setCode(event.target.value)}
									required
									pattern="[0-9]{6,10}"
									maxLength={10}
									disabled={busy}
								/>
							</label>
							<button type="submit" className="primary" disabled={busy}>
								Verify code
							</button>
							<button
								type="button"
								disabled={busy}
								onClick={() => {
									setSentTo("");
									setCode("");
									setStatus("");
									setError("");
								}}
							>
								Change email or request another code
							</button>
						</>
					) : (
						<>
							<label>
								Email{" "}
								<input
									type="email"
									autoComplete="email"
									value={email}
									onChange={(event) => setEmail(event.target.value)}
									required
									maxLength={254}
									disabled={busy}
								/>
							</label>
							<button type="submit" className="primary" disabled={busy}>
								Email me a sign-in code
							</button>
						</>
					)}
				</form>
			)}
			{signedIn && (
				<>
					<p>
						Signed in as {signedIn.email}. {accountText.session}
					</p>
					<button
						type="button"
						disabled={busy}
						onClick={() =>
							void run(async () => {
								const { error } = await accountClient().auth.signOut({
									scope: "local",
								});
								if (error) throw error;
								setEmail("");
								setStatus(accountText.signedOut);
							}, accountText.signOutError)
						}
					>
						Sign out
					</button>
					<button
						type="button"
						disabled={busy}
						onClick={() =>
							void run(async () => {
								setCloud(undefined);
								setCloud(await readAccountCopy(signedIn.id));
								setStatus(accountText.checked);
							}, accountText.readError)
						}
					>
						Check account copy
					</button>
					{cloud !== undefined && (
						<>
							<p>
								Verified journeys on this device: {localCount}. In your account:{" "}
								{cloudCount}.
							</p>
							{plan && plan.changes.length > 0 && (
								<ul>
									{plan.changes.map(({ id, name, before, after }) => (
										<li key={id}>
											{name} ·{" "}
											{before === null
												? "new on this device"
												: `${before} completed here`}{" "}
											· {after} completed in account
										</li>
									))}
								</ul>
							)}
							{plan?.skipped.length ? (
								<p>
									Some account journeys cannot be applied here. Check local
									blockers or free a journey slot: {plan.skipped.join(", ")}.
								</p>
							) : null}
							{plan && plan.changes.length > 0 && (
								<button
									type="button"
									className="primary"
									disabled={busy}
									onClick={() => restore(plan.journeys)}
								>
									Apply listed progress to this device
								</button>
							)}
							{localCount > 0 && (
								<button
									type="button"
									disabled={busy}
									onClick={() => {
										if (
											cloudCount === 0 ||
											confirm(
												"Replace the account copy with verified journey progress from this device?",
											)
										)
											void updateCloud(false);
									}}
								>
									Save device progress to account
								</button>
							)}
							{cloud?.progress && (
								<button
									type="button"
									disabled={busy}
									onClick={() => {
										if (
											confirm(
												"Erase the account copy of your verified journey progress?",
											)
										)
											void updateCloud(true);
									}}
								>
									Erase account progress
								</button>
							)}
						</>
					)}
					{accountDeletionAvailable && (
						<>
							<button
								type="button"
								disabled={busy}
								ref={deletionButton}
								aria-expanded={showDeletion}
								aria-controls="account-deletion-confirmation"
								onClick={() => {
									setShowDeletion(!showDeletion);
									setDeletionText("");
								}}
							>
								{accountText.deleteAccount}
							</button>
							{showDeletion && (
								<form
									id="account-deletion-confirmation"
									onSubmit={(event) => {
										event.preventDefault();
										void removeAccount();
									}}
								>
									<p>{accountText.deleteWarning}</p>
									<label>
										{accountText.deleteLabel}
										<input
											type="text"
											value={deletionText}
											onChange={(event) => setDeletionText(event.target.value)}
											autoComplete="off"
											disabled={busy}
										/>
									</label>
									<button
										type="submit"
										disabled={busy || deletionText !== "DELETE"}
									>
										{accountText.deleteConfirm}
									</button>
									<button
										type="button"
										disabled={busy}
										onClick={() => {
											setShowDeletion(false);
											setDeletionText("");
											deletionButton.current?.focus();
										}}
									>
										Cancel
									</button>
								</form>
							)}
						</>
					)}
				</>
			)}
			<p role="status">{busy ? accountText.busy : status}</p>
			{error && <p role="alert">{error}</p>}
		</>
	);
}
