import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "./style.css";
import { enabled } from "./provider";
import {
	lazy,
	Suspense,
	useEffectEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
	ArrowRight,
	Bell,
	BookOpen,
	Check,
	ChevronDown,
	ChevronRight,
	CircleHelp,
	FileText,
	Footprints,
	GraduationCap,
	Layers,
	LockKeyhole,
	MapPinned,
	NotebookPen,
	Plus,
	Route,
	ShieldCheck,
	Trash2,
	Trophy,
	UserRound,
} from "lucide-react";
import {
	copy,
	extras,
	matchingText,
	scholarshipAlertText,
	steps,
	workspaceText,
} from "./content";
import {
	Card,
	Help,
	Intake,
	Modal,
	Source,
	VerifiedCatalog,
	VerifiedSource,
} from "./dialogs";
import {
	open,
	ready,
	sample,
	startVerified,
	tasks,
	transition,
	type Journey,
} from "./engine";
import {
	clear,
	load,
	loadScholarshipFollows,
	loadScholarshipChecks,
	changeScholarshipChecks,
	save,
	setScholarshipFollow,
} from "./storage";
import { verifiedTemplate } from "./verified-journeys";
import { ScholarshipDiscovery } from "./ScholarshipDiscovery";
import { ScholarshipAlerts } from "./ScholarshipAlerts";
import { currentFollowedScholarships } from "./scholarship-follows";
import {
	applyScholarshipCheckChange,
	currentMatchingScholarships,
	emptyScholarshipChecks,
	type LocalScholarshipChecks,
	type ScholarshipCheckChange,
} from "./scholarship-eligibility";
import { indiaCalendarDay } from "./scholarship-availability";
import { accountAvailable } from "./account-config";

const AccountProgressPanel = lazy(() => import("./AccountProgressPanel"));
const next = (j: Journey) => j.rows.findIndex((_, n) => !j.done.includes(n));
function App() {
	const [list, setList] = useState([sample]),
		[i, select] = useState(2),
		[modal, show] = useState(""),
		[mode, setMode] = useState("loading"),
		[error, warn] = useState(""),
		[message, announce] = useState(""),
		[notes, note] = useState(false);
	const [followed, setFollowed] = useState<string[]>();
	const [savingFollow, setSavingFollow] = useState(false);
	const [followError, setFollowError] = useState("");
	const [alertDay, setAlertDay] = useState(indiaCalendarDay);
	const [eligibility, setEligibility] = useState<LocalScholarshipChecks>();
	const [savingChecks, setSavingChecks] = useState(false);
	const [checksError, setChecksError] = useState("");
	const [restoreFailed, setRestoreFailed] = useState(false);
	const initialJourneys = useRef(list);
	const matchingEntries = currentMatchingScholarships(
		eligibility ?? emptyScholarshipChecks,
		alertDay,
	);
	const monitorsScholarships = Boolean(followed?.length || eligibility?.alerts);
	const followedEntries = currentFollowedScholarships(followed ?? [], alertDay);
	const openAlerts =
		followedEntries.filter(({ status }) => status.key === "open").length +
		matchingEntries.filter(({ template }) => !followed?.includes(template.id))
			.length;
	const detail = useRef<HTMLElement>(null);
	const j = list[0],
		demo = j?.id === "sample",
		template = j && verifiedTemplate(j.id),
		row = j?.rows[i],
		done = j?.done.includes(i),
		current = j ? next(j) : -1,
		blocked = j?.blocks[i] !== undefined;
	function focus(n: number) {
		select(n);
		note(false);
		announce("");
		requestAnimationFrame(() => {
			detail.current?.focus({ preventScroll: true });
			if (matchMedia("(max-width:900px)").matches)
				detail.current?.scrollIntoView({ block: "start" });
		});
	}
	function replace(items: Journey[]) {
		setList(items);
		select(items.length ? Math.max(0, next(items[0])) : 0);
		show("");
		note(false);
		announce("");
	}
	async function restore() {
		try {
			const data = await load();
			if (data) {
				replace(data);
				setMode("saved");
			} else setMode("session");
			warn("");
		} catch {
			setMode("session");
			setRestoreFailed(true);
			warn(workspaceText.restoreError);
		}
	}
	const initialRestore = useEffectEvent(restore);
	useEffect(() => {
		void initialRestore();
		void loadScholarshipFollows().then(setFollowed, () => {
			setFollowError(scholarshipAlertText.readError);
		});
		void loadScholarshipChecks().then(setEligibility, () => {
			setChecksError(matchingText.readError);
		});
	}, []);
	useEffect(() => {
		if (!monitorsScholarships) return;
		const refreshDay = () => setAlertDay(indiaCalendarDay());
		refreshDay();
		window.addEventListener("focus", refreshDay);
		const timer = window.setInterval(refreshDay, 60_000);
		return () => {
			window.removeEventListener("focus", refreshDay);
			window.clearInterval(timer);
		};
	}, [monitorsScholarships]);
	async function changeChecks(change: ScholarshipCheckChange) {
		if (!eligibility || savingChecks) return;
		setSavingChecks(true);
		setChecksError("");
		setEligibility(applyScholarshipCheckChange(eligibility, change));
		try {
			setEligibility(await changeScholarshipChecks(change));
		} catch {
			setEligibility(eligibility);
			setChecksError(matchingText.error);
		} finally {
			setSavingChecks(false);
		}
	}
	const checks = {
		value: eligibility ?? emptyScholarshipChecks,
		busy: eligibility === undefined || savingChecks,
		error: checksError,
		change: changeChecks,
	};
	async function changeFollow(id: string, shouldFollow: boolean) {
		setSavingFollow(true);
		setFollowError("");
		try {
			setFollowed(await setScholarshipFollow(id, shouldFollow));
		} catch {
			setFollowError(scholarshipAlertText.saveError);
		} finally {
			setSavingFollow(false);
		}
	}
	const follows = {
		ids: followed ?? [],
		busy: followed === undefined || savingFollow,
		error: followError,
		change: changeFollow,
	};
	function store(items: Journey[]) {
		if (mode === "saved")
			save(items).catch(() => {
				setMode("session");
				warn("Could not save. Keep this tab open and retry saving in Privacy.");
			});
	}
	function update(change: Partial<Journey>) {
		const items = [{ ...j, ...change }, ...list.slice(1)];
		setList(items);
		store(items);
	}
	function swap(items: Journey[]) {
		replace(items);
		store(items);
	}
	function activate(item: Journey) {
		swap([item, ...list.filter((x) => x.id !== item.id)]);
	}
	function close() {
		show("");
	}
	function toggle() {
		const changed = transition(j, i);
		update(changed);
		const n = next(changed);
		if (!done && n >= 0) focus(n);
		announce(
			done
				? "Step reopened. Dependent steps were reopened too."
				: n < 0
					? "Journey complete!"
					: "Step complete · " + changed.done.length + " of " + j.rows.length,
		);
	}
	if (mode === "loading")
		return (
			<main role="status" className="wrap skeleton">
				{workspaceText.loading}
			</main>
		);
	const percent = j ? Math.round((j.done.length / j.rows.length) * 100) : 0;
	return (
		<>
			<header className="top">
				<div className="wrap bar">
					<button
						type="button"
						className="logo"
						onClick={() => window.scrollTo({ top: 0 })}
					>
						<svg aria-hidden="true" width="39" height="36" viewBox="0 0 42 36">
							<path
								fill="#087563"
								d="M0 32 13 5Q16 0 19 6L22 13 13 32Z M17 32 29 7Q32 1 35 8L42 32H31L29 23 25 32Z"
							/>
							<circle fill="#ef903b" cx="24" cy="4" r="3.5" />
						</svg>
						Murai
					</button>
					<nav>
						<button
							type="button"
							className="active"
							onClick={() => window.scrollTo({ top: 0 })}
						>
							<MapPinned />
							Workspace
						</button>
						<button type="button" onClick={() => show("My journeys")}>
							<Layers />
							My journeys
						</button>
						<button type="button" onClick={() => show("Resources")}>
							<BookOpen />
							Resources
						</button>
					</nav>
					<div className="header-tools">
						<button
							type="button"
							className="alert-button"
							title={scholarshipAlertText.title}
							aria-label={
								openAlerts
									? `${scholarshipAlertText.title} · ${openAlerts} open`
									: scholarshipAlertText.title
							}
							onClick={() => show(scholarshipAlertText.title)}
						>
							<Bell aria-hidden="true" />
							{openAlerts > 0 && <span aria-hidden="true">{openAlerts}</span>}
						</button>
						<button
							type="button"
							className="guest"
							title="Privacy and storage"
							onClick={() => show("Privacy & storage")}
						>
							<span>
								<UserRound />
							</span>
							<span className="guest-name">
								Guest
								<small>
									{mode === "saved" ? "Device saving on" : "Enable saving"}
								</small>
							</span>{" "}
							<ChevronDown size={16} />
						</button>
					</div>
				</div>
			</header>
			<main className="wrap">
				{error && (
					<p role="alert">
						{error}{" "}
						{restoreFailed && (
							<button
								type="button"
								onClick={() => {
									if (
										list === initialJourneys.current ||
										confirm(workspaceText.retryConfirm)
									)
										location.reload();
								}}
							>
								{workspaceText.retryDevice}
							</button>
						)}
					</p>
				)}
				<div className="heading workspace-heading">
					<div className="workspace-intro">
						<h1>{workspaceText.heading}</h1>
						<p>{workspaceText.intro}</p>
					</div>
					<div className="workspace-options">
						<button
							type="button"
							className="primary"
							onClick={() => show("Find scholarships")}
						>
							Find scholarships <ArrowRight size={16} />
						</button>
						<button
							type="button"
							className="outline"
							onClick={() => show("New journey")}
						>
							<Plus /> New journey
						</button>
					</div>
				</div>
				{!j ? (
					<section className="panel">
						<h2>Start your first journey</h2>
						<p>
							Use your own instructions or try the archived scholarship
							walkthrough.
						</p>
						<button
							type="button"
							className="outline"
							onClick={() => activate(sample)}
						>
							Try practice journey
						</button>
					</section>
				) : (
					<>
						<section className="hero">
							<div className="tag">
								<GraduationCap />
								{demo
									? copy.archive
									: template
										? `Source-checked guide · ${template.jurisdiction}`
										: "Personal journey · Unverified"}
							</div>
							<h2>{j.name}</h2>
							<div className="meter">
								<div>
									<span>
										{j.done.length} of {j.rows.length} steps completed
									</span>
									<b>{percent}%</b>
								</div>
								<progress
									value={percent}
									max="100"
									aria-label="Journey progress"
								/>
							</div>
						</section>
						{template && <p className="guide-scope">{template.overview}</p>}
						<div className="grid">
							<section className="panel trail" id="map">
								<header>
									<h2>
										<Route />
										Journey map
									</h2>
									<button
										type="button"
										className="icon"
										title="How the map works"
										aria-label="How the map works"
										onClick={() => show("Using your map")}
									>
										<CircleHelp />
									</button>
								</header>
								<ol>
									{j.rows.map((r, n) => {
										const complete = j.done.includes(n),
											available = open(j, n),
											issue = j.blocks[n] !== undefined;
										return (
											<li
												key={r.ref}
												className={
													complete ? "complete" : available ? "available" : ""
												}
											>
												<button
													type="button"
													aria-current={i === n ? "step" : undefined}
													onClick={() => focus(n)}
												>
													<span className="marker">
														{complete ? <Check size={18} /> : n + 1}
													</span>
													<span>
														{r.title}
														<small>
															{issue
																? copy.blocked
																: complete
																	? copy.done
																	: available
																		? copy.current
																		: copy.later}
														</small>
													</span>
													{available ? (
														<ChevronRight />
													) : (
														<LockKeyhole size={16} />
													)}
												</button>
											</li>
										);
									})}
								</ol>
							</section>
							<section
								className="panel detail"
								tabIndex={-1}
								ref={detail}
								aria-label="Step details"
							>
								<header>
									<strong className="eyebrow">
										Step {i + 1} of {j.rows.length}
									</strong>
									<a className="jump" href="#map">
										View map
									</a>
									<button
										type="button"
										className="quiet"
										aria-expanded={notes}
										onClick={() => note(!notes)}
									>
										<NotebookPen />
										Notes{j.notes[i] ? " •" : ""}
									</button>
								</header>
								{notes && (
									<label>
										Private notes and open questions
										<textarea
											maxLength={1500}
											value={j.notes[i] ?? ""}
											onChange={(e) =>
												update({ notes: { ...j.notes, [i]: e.target.value } })
											}
										/>
										{copy.private}
									</label>
								)}
								<h2>{row.title}</h2>
								<p>
									{demo
										? steps[i][1]
										: (template?.steps[i].detail ??
											"From your personal instructions. Confirm requirements with the issuer before marking complete.")}
								</p>
								{!open(j, i) && (
									<div className="notice">
										Complete first{" "}
										{row.needs
											.filter((n) => !j.done.includes(n))
											.map((n) => (
												<button key={n} type="button" onClick={() => focus(n)}>
													{j.rows[n].title} <ArrowRight />
												</button>
											))}
									</div>
								)}
								{demo && (
									<fieldset disabled={done || !open(j, i)}>
										<legend>
											{i === 2 ? "Required documents" : "Step checklist"}
										</legend>
										{tasks(j, i).map((task, n) => {
											const id = i + "." + n;
											return (
												task && (
													<label className="task" key={task}>
														<input
															type="checkbox"
															checked={j.checks.includes(id)}
															onChange={(e) =>
																update({
																	checks: e.target.checked
																		? [...j.checks, id]
																		: j.checks.filter((x) => x !== id),
																})
															}
														/>
														{task}
													</label>
												)
											);
										})}
										{i === 2 &&
											extras.map((s, n) => (
												<label className="condition" key={s}>
													{n
														? "Does disability certification apply?"
														: "Applying under a reserved category?"}
													<select
														value={j.answers[n]}
														onChange={(e) => {
															const answers = [...j.answers];
															answers[n] = e.target.value as
																| "Yes"
																| "No"
																| "Unsure";
															update({
																answers,
																checks: j.checks.filter(
																	(x) => x !== "2." + (n + 2),
																),
															});
														}}
													>
														<option>Unsure</option>
														<option>Yes</option>
														<option>No</option>
													</select>
												</label>
											))}
									</fieldset>
								)}
								{demo ? (
									<button
										type="button"
										className="reference"
										onClick={() => show("Source details")}
									>
										<FileText />
										Official FAQ · {row.ref}
										<ChevronRight />
									</button>
								) : template ? (
									<VerifiedSource template={template} reference={row.ref} />
								) : (
									<div>
										<p>{row.ref} · Unverified personal step</p>
										{j.source?.kind === "official" && (
											<a
												className="source"
												href={j.source.url}
												target="_blank"
												rel="noreferrer"
											>
												Open official source
											</a>
										)}
										{j.source && (
											<small>
												Source fingerprint {j.source.sha256.slice(0, 12)}
												{j.source.kind === "official" &&
													` · Retrieved ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(j.source.retrieved))}`}
											</small>
										)}
									</div>
								)}
								{current < 0 && (
									<div className="notice">
										<Trophy /> All steps complete. Your journey is ready to
										review.
									</div>
								)}
								<div className="actions">
									<button
										type="button"
										className="primary"
										disabled={!done && !ready(j, i)}
										onClick={toggle}
									>
										<Check />
										{done ? "Reopen step" : "Mark complete"}
									</button>
									{!done && open(j, i) && (
										<button
											type="button"
											className="outline"
											onClick={() => show("Get unstuck")}
										>
											<CircleHelp />
											{blocked ? "Review blocker" : "I’m stuck"}
										</button>
									)}
								</div>
								{!done && open(j, i) && !ready(j, i) && (
									<small>
										{blocked
											? "Review and clear the blocker to continue."
											: "Check the items and answer any questions to continue."}
									</small>
								)}
								<div role="status" className="feedback" key={message}>
									{message && (
										<>
											<Footprints />
											{message}
										</>
									)}
								</div>
							</section>
						</div>
					</>
				)}
				<footer>
					<button type="button" onClick={() => show("Privacy & storage")}>
						<ShieldCheck />
						{mode === "saved" ? copy.saved : copy.memory} · Privacy
					</button>
					<span>
						{enabled() ? "Local AI optional" : "Local rules · AI off"}
					</span>
				</footer>
			</main>
			{modal && (
				<Modal title={modal} close={close}>
					{modal === "Find scholarships" && (
						<ScholarshipDiscovery
							journeys={list}
							follows={follows}
							checks={checks}
							choose={(item) =>
								activate(
									list.find((journey) => journey.id === item.id) ??
										startVerified(item),
								)
							}
						/>
					)}
					{modal === scholarshipAlertText.title && (
						<ScholarshipAlerts
							entries={followedEntries}
							follows={follows}
							checks={checks}
							matches={matchingEntries}
							search={() => show("Find scholarships")}
						/>
					)}
					{modal === "New journey" &&
						(list.length >= 50 ? (
							<>
								<p>Remove a journey first. This browser supports 50.</p>
								<button
									type="button"
									className="outline"
									onClick={() => show("Verified journeys")}
								>
									Browse verified journeys
								</button>
							</>
						) : (
							<>
								<button
									type="button"
									className="outline"
									onClick={() => show("Verified journeys")}
								>
									Browse verified journeys <ArrowRight />
								</button>
								<Intake start={activate} />
							</>
						))}
					{modal === "Verified journeys" && (
						<>
							<button
								type="button"
								className="outline"
								onClick={() => show("New journey")}
							>
								Use your own instructions
							</button>
							<VerifiedCatalog
								journeys={list}
								choose={(item) =>
									activate(
										list.find((journey) => journey.id === item.id) ??
											startVerified(item),
									)
								}
							/>
						</>
					)}
					{modal === "My journeys" && (
						<>
							{list.map((x, n) => (
								<div className="entry" key={x.id}>
									<button type="button" onClick={() => activate(x)}>
										{x.name} · {x.done.length}/{x.rows.length}
									</button>
									<button
										type="button"
										aria-label={"Delete " + x.name}
										onClick={() => {
											if (confirm("Delete this journey and all its notes?"))
												swap(list.filter((_, idx) => idx !== n));
										}}
									>
										<Trash2 />
									</button>
								</div>
							))}
							{!list.some((x) => x.id === "sample") && list.length < 50 && (
								<button type="button" onClick={() => activate(sample)}>
									Try scholarship practice
								</button>
							)}
							<button
								type="button"
								className="primary"
								onClick={() => show("New journey")}
							>
								<Plus />
								New journey
							</button>
						</>
					)}
					{modal === "Privacy & storage" && (
						<>
							<p>
								{mode === "saved" ? copy.saved : copy.memory}. Device saving
								includes steps, answers, blocker categories and private notes.
								Anyone with access to this browser profile may see them. Browser
								cleanup can erase them.
							</p>
							<p>
								Session data disappears on reload. Raw intake text and Stuck
								Cards are never saved automatically.
							</p>
							<p>{scholarshipAlertText.privacy}</p>
							{((!followed && followError) ||
								(!eligibility && checksError)) && (
								<p>{workspaceText.storageUnavailable}</p>
							)}
							{accountAvailable && mode !== "loading" && (
								<button type="button" onClick={() => show("Account progress")}>
									Account progress
								</button>
							)}
							{mode !== "saved" && !restoreFailed && (
								<button
									type="button"
									className="primary"
									onClick={async () => {
										try {
											await save(list);
											setMode("saved");
											warn("");
											close();
										} catch {
											warn("Could not save. Retry in Privacy.");
											close();
										}
									}}
								>
									Save on this device
								</button>
							)}
							<button
								type="button"
								disabled={follows.busy || checks.busy}
								onClick={async () => {
									if (
										confirm(
											"Erase all journeys, notes, preferences and scholarship follows from this browser?",
										)
									) {
										try {
											await clear();
											setFollowed([]);
											setFollowError("");
											setEligibility(emptyScholarshipChecks);
											setChecksError("");
											setRestoreFailed(false);
											setMode("session");
											replace([]);
											warn("");
										} catch {
											warn("Erase failed. Retry from Privacy.");
											close();
										}
									}
								}}
							>
								Erase all data
							</button>
						</>
					)}
					{["Resources", "Source details", "Using your map"].includes(
						modal,
					) && (
						<>
							<h3>How to use Murai</h3>
							<p>
								Choose a step to see its prerequisites. Reopening a step also
								reopens dependent steps. Choose “I’m stuck” to review options or
								make a Stuck Card for a mentor.
							</p>
							<p>
								The sample begins with two example steps completed. Open Guest
								to enable saving before reloading.
							</p>
							<h3>PM-USP Central Sector Scholarship</h3>
							<p>{copy.archiveNotice}</p>
							{demo && (
								<p>
									{row.ref} · {steps[i][1]}
								</p>
							)}
							<Source />
						</>
					)}
					{modal === "Account progress" && accountAvailable && (
						<Suspense fallback={<p role="status">Loading account tools…</p>}>
							<AccountProgressPanel
								journeys={list}
								restore={(items) => {
									swap(items);
									announce("Account progress applied on this device.");
								}}
							/>
						</Suspense>
					)}
					{modal === "Get unstuck" && (
						<Help
							j={j}
							i={i}
							record={(k) => {
								const blocks = { ...j.blocks };
								if (k < 0) {
									delete blocks[i];
									close();
								} else blocks[i] = k;
								update({ blocks });
							}}
							share={() => show("Stuck Card")}
						/>
					)}
					{modal === "Stuck Card" && <Card j={j} i={i} />}
				</Modal>
			)}
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
