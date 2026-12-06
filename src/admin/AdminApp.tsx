import { useEffect, useRef, useState } from "react";
import {
  IonAlert,
  IonApp,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
} from "@ionic/react";
import {
  addOutline,
  archiveOutline,
  createOutline,
  logOutOutline,
  trashOutline,
  imagesOutline,
  checkmarkCircleOutline,
  lockClosedOutline,
} from "ionicons/icons";
import {
  browserSessionPersistence,
  getRedirectResult,
  GoogleAuthProvider,
  onIdTokenChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "../activities/firebase";
import {
  archiveActivity,
  deleteActivity,
  watchActivities,
} from "../activities/repository";
import type { Activity } from "../activities/model";
import ActivityEditor from "./ActivityEditor";
import PrivateMedia from "./PrivateMedia";
import "../styles.css";
import "./admin.css";

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export default function AdminApp() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [redirectOffered, setRedirectOffered] = useState(false);
  const [items, setItems] = useState<Activity[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<Activity | undefined>();
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Activity | null>(null);
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.title = "Mama Sy’s Activity Studio | Children Universe";
    void getRedirectResult(auth).catch(() =>
      setError("Sign-in could not be completed. Please try again."),
    );
    return onIdTokenChanged(auth, async (current) => {
      setUser(current);
      setAuthorized(false);
      try {
        if (current) {
          const result = await current.getIdTokenResult();
          setAuthorized(
            result.claims.contentAdmin === true && current.emailVerified,
          );
        }
      } catch {
        setError("Your access could not be checked. Please sign in again.");
      } finally {
        setChecking(false);
      }
    });
  }, []);
  useEffect(() => {
    if (!authorized) {
      setItems([]);
      return;
    }
    return watchActivities(true, setItems, () =>
      setError(
        "Activities could not be loaded. Check your connection, or sign in again if your access changed.",
      ),
    );
  }, [authorized]);
  useEffect(() => {
    if (editing)
      editor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [editing, selected?.id]);
  const login = async (redirect = false) => {
    setError("");
    setSigningIn(true);
    try {
      await setPersistence(auth, browserSessionPersistence);
      if (redirect) await signInWithRedirect(auth, provider);
      else await signInWithPopup(auth, provider);
    } catch (problem) {
      const code = (problem as { code?: string }).code;
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      )
        setError("Sign-in was canceled. You can try again when ready.");
      else if (code === "auth/popup-blocked") {
        setRedirectOffered(true);
        setError(
          "Your browser blocked the sign-in window. Use full-page sign-in below.",
        );
      } else
        setError(
          "Google sign-in is unavailable right now. Check your connection and try again.",
        );
    } finally {
      setSigningIn(false);
    }
  };
  const canLeave = () =>
    !busy &&
    (!dirty || window.confirm("Discard your unsaved activity changes?"));
  const openEditor = (activity?: Activity) => {
    if (!canLeave()) return;
    setDirty(false);
    setSelected(activity);
    setEditing(true);
    setError("");
    setNotice("");
  };
  const closeEditor = () => {
    if (!canLeave()) return;
    setEditing(false);
    setSelected(undefined);
    setDirty(false);
  };
  const logout = async () => {
    if (!canLeave()) return;
    await signOut(auth);
    setEditing(false);
    setDirty(false);
    setNotice("");
  };
  const archive = async (activity: Activity) => {
    if (!canLeave()) return;
    setBusy(true);
    setError("");
    try {
      await archiveActivity(activity);
      setNotice("Activity archived. It is no longer on the public carousel.");
      setEditing(false);
      setDirty(false);
    } catch {
      setError("This activity could not be archived. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    const activity = deleting;
    setDeleting(null);
    if (!activity) return;
    setBusy(true);
    setError("");
    try {
      await deleteActivity(activity);
      setNotice("Activity and its media deleted.");
      setEditing(false);
      setDirty(false);
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const visible = items.filter(
    (item) =>
      (filter === "all" || item.status === filter) &&
      `${item.title} ${item.caption}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <IonApp>
      <IonPage>
        <IonHeader className="studio-header">
          <div className="container studio-navigation">
            <a
              href="/"
              className="studio-brand"
              onClick={(event) => {
                if (!canLeave()) event.preventDefault();
              }}
            >
              <img
                src="/branding/logo-mark.webp"
                alt=""
                width="43"
                height="43"
              />
              <span>
                Children Universe<small>Mama Sy’s Activity Studio</small>
              </span>
            </a>
            {authorized ? (
              <button
                className="studio-signout"
                onClick={() => void logout()}
                disabled={busy}
              >
                <IonIcon aria-hidden="true" icon={logOutOutline} />
                Sign out
              </button>
            ) : (
              <a href="/">Back to the website</a>
            )}
          </div>
        </IonHeader>
        <IonContent>
          <main className="admin-main">
            {checking ? (
              <div className="admin-login">
                <p role="status">Checking your sign-in…</p>
              </div>
            ) : !authorized ? (
              <section
                className="admin-login"
                aria-labelledby="admin-login-title"
              >
                <span className="login-icon">
                  <IonIcon icon={lockClosedOutline} aria-hidden="true" />
                </span>
                <p className="eyebrow">A PRIVATE SPACE FOR MAMA SY</p>
                <h1 id="admin-login-title">
                  Little moments.
                  <br />
                  <em>Lovingly shared.</em>
                </h1>
                <p>
                  Keep the activity carousel fresh with photos, short videos,
                  and little stories from the day.
                </p>
                {user ? (
                  <>
                    <p className="admin-error" role="alert">
                      This Google account is not authorized to manage Children
                      Universe. Only approved admin accounts can continue.
                    </p>
                    <p className="signed-in-email">Signed in as {user.email}</p>
                    <button
                      className="admin-button"
                      onClick={() => void signOut(auth)}
                    >
                      Use a different account
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="google-signin"
                      onClick={() => void login()}
                      disabled={signingIn}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285f4"
                          d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.7 4.7 0 0 1-2 3.1v2.6h3.4c2-1.8 2.8-4.5 2.8-7.6z"
                        />
                        <path
                          fill="#34a853"
                          d="M12 22c2.7 0 5-.9 6.7-2.4l-3.4-2.6c-.9.6-2 1-3.3 1-2.6 0-4.8-1.8-5.6-4.2H2.9v2.7A10 10 0 0 0 12 22z"
                        />
                        <path
                          fill="#fbbc05"
                          d="M6.4 13.8a6 6 0 0 1 0-3.6V7.5H2.9a10 10 0 0 0 0 9z"
                        />
                        <path
                          fill="#ea4335"
                          d="M12 6c1.5 0 2.8.5 3.8 1.5l3-3A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9.1 5.5l3.5 2.7C7.2 7.8 9.4 6 12 6z"
                        />
                      </svg>
                      {signingIn ? "Opening Google…" : "Continue with Google"}
                    </button>
                    {redirectOffered && (
                      <button
                        className="text-link"
                        onClick={() => void login(true)}
                      >
                        Use full-page sign-in
                      </button>
                    )}
                    <p className="login-note">
                      Only approved admin accounts can edit or upload. There is
                      no public registration.
                    </p>
                  </>
                )}
                {error && (
                  <p className="admin-error" role="alert">
                    {error}
                  </p>
                )}
              </section>
            ) : (
              <div className="container studio-content">
                <div className="studio-welcome">
                  <div>
                    <p className="eyebrow">WELCOME BACK, MAMA SY.</p>
                    <h1>
                      Your little <em>story studio.</em>
                    </h1>
                    <p>
                      A photo, a video, a few kind words. Bring families into
                      the little moments.
                    </p>
                  </div>
                  <button
                    className="admin-button"
                    onClick={() => openEditor()}
                    disabled={busy}
                  >
                    <IonIcon aria-hidden="true" icon={addOutline} />
                    Add an activity
                  </button>
                </div>
                <div className="studio-stats">
                  <span>
                    <strong>
                      {
                        items.filter((item) => item.status === "published")
                          .length
                      }
                    </strong>
                    Published moments
                  </span>
                  <span>
                    <strong>
                      {items.filter((item) => item.status === "draft").length}
                    </strong>
                    Private drafts
                  </span>
                  <span>
                    <strong>
                      {
                        items.filter((item) => item.status === "archived")
                          .length
                      }
                    </strong>
                    Archived activities
                  </span>
                  <a href="/#activities" target="_blank" rel="noreferrer">
                    View the public carousel
                  </a>
                </div>
                <details className="studio-guide">
                  <summary>A gentle guide to sharing</summary>
                  <div>
                    <p>
                      <strong>Add a moment.</strong> Choose a photo or a short
                      video. Photos are resized and stripped of location
                      metadata in your browser.
                    </p>
                    <p>
                      <strong>Tell its story.</strong> Add a title, caption,
                      date, and a helpful description. Add captions for videos
                      with meaningful audio.
                    </p>
                    <p>
                      <strong>Check, then share.</strong> Confirm permission
                      before publishing. Drafts stay private. Archive an update
                      to take it off the public carousel, or delete it and its
                      files.
                    </p>
                    <p>
                      Published media can be viewed and downloaded by visitors.
                      Use only approved media and avoid children’s full names,
                      personal details, or private family updates.
                    </p>
                  </div>
                </details>
                {notice && (
                  <p className="admin-notice" role="status">
                    <IonIcon aria-hidden="true" icon={checkmarkCircleOutline} />
                    {notice}
                  </p>
                )}
                {error && (
                  <p className="admin-error" role="alert">
                    {error}
                  </p>
                )}
                <div
                  className={`studio-workspace ${editing ? "has-editor" : ""}`}
                >
                  <section
                    className="studio-library"
                    aria-labelledby="library-title"
                  >
                    <div className="library-heading">
                      <h2 id="library-title">Your activities</h2>
                      <span>Latest 100 updates</span>
                    </div>
                    <label className="sr-only" htmlFor="activity-search">
                      Search activities
                    </label>
                    <input
                      id="activity-search"
                      className="activity-search"
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Find a little moment…"
                    />
                    <div
                      className="studio-filters"
                      role="group"
                      aria-label="Filter saved activities"
                    >
                      {["all", "published", "draft", "archived"].map(
                        (value) => (
                          <button
                            key={value}
                            aria-pressed={filter === value}
                            onClick={() => setFilter(value)}
                          >
                            {value === "all"
                              ? "All activities"
                              : value === "draft"
                                ? "Drafts"
                                : value[0].toUpperCase() + value.slice(1)}
                          </button>
                        ),
                      )}
                    </div>
                    {visible.length ? (
                      <div className="studio-activity-list">
                        {visible.map((activity) => (
                          <article
                            className="studio-activity-card"
                            key={activity.id}
                          >
                            <div className="studio-thumbnail">
                              <PrivateMedia activity={activity} thumbnail />
                            </div>
                            <div className="studio-card-copy">
                              <span
                                className={`activity-status status-${activity.status}`}
                              >
                                {activity.status}
                                {activity.featured ? " · Featured" : ""}
                              </span>
                              <h3>{activity.title}</h3>
                              <p>
                                {activity.category} · {activity.eventDate}
                              </p>
                              <div className="studio-card-actions">
                                <button
                                  disabled={busy}
                                  onClick={() => openEditor(activity)}
                                  aria-label={`Edit ${activity.title}`}
                                >
                                  <IonIcon
                                    aria-hidden="true"
                                    icon={createOutline}
                                  />
                                  Edit
                                </button>
                                {activity.status !== "archived" && (
                                  <button
                                    disabled={busy}
                                    onClick={() => void archive(activity)}
                                    aria-label={`Archive ${activity.title}`}
                                  >
                                    <IonIcon
                                      aria-hidden="true"
                                      icon={archiveOutline}
                                    />
                                    Archive
                                  </button>
                                )}
                                <button
                                  className="delete-action"
                                  disabled={busy}
                                  onClick={() => {
                                    if (canLeave()) setDeleting(activity);
                                  }}
                                  aria-label={`Delete ${activity.title}`}
                                >
                                  <IonIcon
                                    aria-hidden="true"
                                    icon={trashOutline}
                                  />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="studio-empty">
                        <IonIcon aria-hidden="true" icon={imagesOutline} />
                        <h3>
                          {items.length
                            ? "No matching moments yet."
                            : "Your first little story starts here."}
                        </h3>
                        <p>
                          {items.length
                            ? "Try another search or filter."
                            : "Add a photo or video, save a private draft, and publish when it’s ready."}
                        </p>
                        {!items.length && (
                          <button
                            className="admin-button secondary"
                            onClick={() => openEditor()}
                          >
                            Add your first activity
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                  {editing && (
                    <div ref={editor} className="editor-column">
                      <ActivityEditor
                        key={selected?.id || "new"}
                        existing={selected}
                        onSaved={(message) => {
                          setNotice(message);
                          setEditing(false);
                          setSelected(undefined);
                          setDirty(false);
                        }}
                        onCancel={closeEditor}
                        onDirtyChange={setDirty}
                        onBusyChange={setBusy}
                      />
                    </div>
                  )}
                </div>
                <p className="studio-footer">
                  <IonIcon aria-hidden="true" icon={lockClosedOutline} />
                  Signed in as {user?.email}. Your session ends when this
                  browser session closes.
                </p>
              </div>
            )}
          </main>
        </IonContent>
        <IonAlert
          isOpen={deleting !== null}
          onDidDismiss={() => setDeleting(null)}
          header="Delete this activity?"
          subHeader={deleting?.title}
          message="The activity and its uploaded files will be permanently removed. Archiving is a gentler option if you might want it later."
          buttons={[
            { text: "Keep activity", role: "cancel" },
            {
              text: "Delete permanently",
              role: "destructive",
              handler: () => {
                void remove();
              },
            },
          ]}
        />
      </IonPage>
    </IonApp>
  );
}
