import { lazy, Suspense, useRef, useState, type FormEvent } from "react";
import "./activities/gallery.css";
const ActivityGallery = lazy(() => import("./activities/ActivityGallery"));
const ClassroomPhoto = lazy(() => import("./activities/ClassroomPhoto"));
import {
  IonApp,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonPage,
} from "@ionic/react";
import {
  callOutline,
  locationOutline,
  menuOutline,
  closeOutline,
  heartOutline,
  sparklesOutline,
  chatbubbleEllipsesOutline,
  sunnyOutline,
  leafOutline,
  bookOutline,
  musicalNotesOutline,
  checkmarkOutline,
  copyOutline,
} from "ionicons/icons";

const PHONE = "+12024924898";
const MAP =
  "https://www.google.com/maps/search/?api=1&query=2919+S+67th+St+Philadelphia+PA+19142";

function Sun({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        <circle cx="50" cy="50" r="24" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 8v9" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <path d="M41 50v2m18-2v2m-16 8q7 6 14 0" />
      </g>
    </svg>
  );
}

function Flower({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <g fill="currentColor">
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="26"
            rx="13"
            ry="23"
            transform={`rotate(${i * 45} 50 50)`}
          />
        ))}
      </g>
      <circle cx="50" cy="50" r="16" fill="#f7c77b" />
      <path
        d="M44 49v2m12-2v2m-12 7q6 5 12 0"
        fill="none"
        stroke="#234b3d"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a
      className={`logo ${light ? "logo-light" : ""}`}
      href="#home"
      aria-label="Children Universe home"
    >
      <span className="logo-symbol">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="17" fill="#f6be7b" />
          <ellipse
            cx="32"
            cy="33"
            rx="29"
            ry="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            transform="rotate(-28 32 33)"
          />
          <path
            d="M48 7v8m-4-4h8M10 47v7m-3-3.5h6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="26" cy="30" r="1.5" fill="currentColor" />
          <circle cx="36" cy="30" r="1.5" fill="currentColor" />
          <path
            d="M27 37q5 4 9-1"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span>
        Children
        <span className="logo-second">
          Universe<span className="logo-dot">✦</span>
        </span>
      </span>
    </a>
  );
}

const dayParts = [
  {
    label: "A happy hello",
    title: "A familiar face. A fresh start.",
    body: "A warm welcome makes room for a little courage. Settling in, finding a favorite activity, and reconnecting with friends can turn a goodbye into a good beginning.",
    image: "/images/inclusive/classroom.webp",
    alt: "An educator joining children at a play table",
    icon: sunnyOutline,
    tag: "CONNECTION COMES FIRST",
  },
  {
    label: "Time to explore",
    title: "Big discoveries in little moments.",
    body: "A tower to build. A color to mix. A question to ask. Hands-on play gives children a beautiful way to try things, solve problems, and make discoveries of their own.",
    image: "/images/hero.webp",
    alt: "Two children exploring colorful wooden building blocks",
    icon: sparklesOutline,
    tag: "FOLLOWING THEIR CURIOSITY",
  },
  {
    label: "A little reset",
    title: "Room to slow down, too.",
    body: "Little explorers need a gentler pace sometimes. Quiet stories, a cozy pause, and a chance to recharge belong alongside all the excitement of growing.",
    image: "/images/inclusive/friends.webp",
    alt: "Children sharing a story with an educator",
    icon: bookOutline,
    tag: "A BALANCE OF PLAY & PAUSE",
  },
  {
    label: "More to share",
    title: "Little stories to bring home.",
    body: "A new song, a kind gesture, a proud “I did it!” The small moments are the big moments. A conversation with Mama Sy is a lovely way to stay connected.",
    image: "/images/inclusive/art.webp",
    alt: "Children and an educator enjoying colorful play activities",
    icon: heartOutline,
    tag: "GROWING TOGETHER",
  },
];

const faqs = [
  {
    q: "How do I arrange a visit?",
    a: "We would love to meet you. Call Mama Sy at 202 492 4898, or use “Plan a visit” to prepare a text with your preferred day. Mama Sy will confirm a time with you before you visit.",
  },
  {
    q: "What ages do you welcome?",
    a: "Contact Mama Sy to discuss your child’s age, stage, and care needs. She can tell you which options and spaces are currently available and help you decide whether Children Universe is a good fit.",
  },
  {
    q: "What are your hours and tuition?",
    a: "Please call or text Mama Sy for current operating hours, tuition, and schedule options. We keep these conversations personal so you can get information that fits your family.",
  },
  {
    q: "What should I ask during my visit?",
    a: "Bring your questions about daily routines, meals, rest, safety practices, communication, and enrollment. Share what helps your child feel comfortable, too. A visit is your time to get to know us.",
  },
  {
    q: "Where are you located?",
    a: "You will find Children Universe at 2919 S 67th St, Philadelphia, PA 19142, in Southwest Philadelphia. Please arrange a visit with Mama Sy before stopping by.",
  },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [day, setDay] = useState(0);
  const [prepared, setPrepared] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [details, setDetails] = useState({
    name: "",
    age: "",
    date: "",
    note: "",
    consent: false,
  });
  const modal = useRef<HTMLIonModalElement>(null);
  const openVisit = () => {
    setMenuOpen(false);
    setPrepared("");
    setCopyStatus("");
    setDetails({ name: "", age: "", date: "", note: "", consent: false });
    setVisitOpen(true);
  };
  const navigate = () => setMenuOpen(false);
  const prepareMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const date = String(data.get("date") || "");
    const formattedDate = date
      ? new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "";
    setPrepared(
      `Hi Mama Sy! My name is ${String(data.get("name")).trim()}. I’m interested in visiting Children Universe. My child is ${data.get("age")}.${formattedDate ? ` My preferred visit day is ${formattedDate}.` : ""}${String(data.get("note")).trim() ? ` ${String(data.get("note")).trim()}` : ""} Please let me know about availability and a good time to visit. Thank you!`,
    );
  };
  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(prepared);
      setCopyStatus("Message copied. Paste it into a text to 202 492 4898.");
    } catch {
      setCopyStatus(
        "Select and copy the message below, then text it to 202 492 4898.",
      );
    }
  };
  const today = new Date();
  const minimumDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  return (
    <IonApp>
      <IonPage>
        <IonHeader className="site-header">
          <div className="announcement">
            <span>A little wonder. A lot of love.</span>
            <a href={MAP} target="_blank" rel="noreferrer">
              <IonIcon aria-hidden="true" icon={locationOutline} /> Southwest
              Philadelphia
            </a>
          </div>
          <div className="nav-wrap">
            <nav className="navigation container" aria-label="Main navigation">
              <Logo />
              <div className="desktop-nav">
                <a href="#about">Our story</a>
                <a href="#learning">Growing & learning</a>
                <a href="#day">A day here</a>
                <a href="#activities">Activities</a>
                <a href="#questions">FAQs</a>
              </div>
              <IonButton className="button nav-visit" onClick={openVisit}>
                Plan a visit{" "}
                <IonIcon aria-hidden="true" slot="start" icon={sunnyOutline} />
              </IonButton>
              <button
                className="menu-toggle"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <IonIcon
                  aria-hidden="true"
                  icon={menuOpen ? closeOutline : menuOutline}
                />
              </button>
            </nav>
          </div>
          {menuOpen && (
            <nav
              id="mobile-navigation"
              className="mobile-nav"
              aria-label="Mobile navigation"
            >
              <a href="#about" onClick={navigate}>
                Our story
              </a>
              <a href="#learning" onClick={navigate}>
                Growing & learning
              </a>
              <a href="#day" onClick={navigate}>
                A day here
              </a>
              <a href="#activities" onClick={navigate}>
                Activities
              </a>
              <a href="#questions" onClick={navigate}>
                FAQs
              </a>
              <a href="#visit" onClick={navigate}>
                Find us
              </a>
              <IonButton className="button" onClick={openVisit}>
                Plan a visit
              </IonButton>
            </nav>
          )}
        </IonHeader>
        <IonContent>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <main id="main-content">
            <section className="hero" id="home" aria-labelledby="hero-title">
              <div className="container hero-grid">
                <div className="hero-copy">
                  <p className="eyebrow">
                    <span className="tiny-spark">✳</span> SMALL BEGINNINGS.
                    ENDLESS POSSIBILITIES.
                  </p>
                  <h1 id="hero-title">
                    Little people.
                    <br />
                    Big <em>possibilities.</em>
                  </h1>
                  <p className="hero-description">
                    A happy place to play, discover, and become.
                    <br className="desktop-break" /> Welcome to your child’s
                    little universe.
                  </p>
                  <div className="hero-actions">
                    <IonButton className="button" onClick={openVisit}>
                      Come say hello{" "}
                      <IonIcon
                        aria-hidden="true"
                        slot="start"
                        icon={sunnyOutline}
                      />
                    </IonButton>
                    <a className="text-link" href="#about">
                      Get to know us <span className="link-line" />
                    </a>
                  </div>
                  <div className="hero-location">
                    <IonIcon aria-hidden="true" icon={locationOutline} />
                    <span>Rooted in Southwest Philadelphia</span>
                  </div>
                </div>
                <div className="hero-art">
                  <div className="hero-orbit" />
                  <div className="hero-photo">
                    <img
                      src="/images/inclusive/art.webp"
                      width="1200"
                      height="800"
                      alt="Children painting together, each exploring their own creativity"
                      fetchPriority="high"
                    />
                  </div>
                  <Sun className="hero-sun" />
                  <span className="hero-spark spark-one">✦</span>
                  <span className="hero-spark spark-two">✧</span>
                  <div className="hero-note">
                    <span className="note-heart">♡</span>
                    <span>
                      Little minds.
                      <br />A whole lot of wonder.
                    </span>
                  </div>
                  <span className="photo-squiggle" aria-hidden="true">
                    <svg viewBox="0 0 110 45">
                      <path d="M3 24Q17 1 30 23T57 23T84 23T109 23" />
                    </svg>
                  </span>
                </div>
              </div>
            </section>

            <div className="values-strip">
              <div className="container values-inner">
                <span>
                  <IonIcon aria-hidden="true" icon={heartOutline} /> A place to
                  belong
                </span>
                <span>
                  <IonIcon aria-hidden="true" icon={sparklesOutline} />{" "}
                  Curiosity, encouraged
                </span>
                <span>
                  <IonIcon aria-hidden="true" icon={leafOutline} /> Growing at
                  their own pace
                </span>
                <span>
                  <IonIcon
                    aria-hidden="true"
                    icon={chatbubbleEllipsesOutline}
                  />{" "}
                  Families, connected
                </span>
              </div>
            </div>

            <section
              className="about section-pad"
              id="about"
              aria-labelledby="about-title"
            >
              <div className="container about-grid">
                <div className="about-art">
                  <Suspense
                    fallback={
                      <img
                        className="about-photo"
                        src="/images/inclusive/classroom.webp"
                        width="1400"
                        height="935"
                        alt="Children and an educator sharing a creative play activity"
                        loading="lazy"
                      />
                    }
                  >
                    <ClassroomPhoto />
                  </Suspense>
                  <div className="about-stamp">
                    <Flower />
                    <span>
                      A little place.
                      <br />A big heart.
                    </span>
                  </div>
                  <span className="small-spark" aria-hidden="true">
                    ✧
                  </span>
                </div>
                <div className="about-copy">
                  <p className="eyebrow">HELLO, NEIGHBOR.</p>
                  <h2 id="about-title">
                    Their world is growing.
                    <br />
                    <em>Let’s nurture it.</em>
                  </h2>
                  <p>
                    Choosing care for your little one is a big feeling. You want
                    a place where they can be themselves, try something new, and
                    feel that they belong.
                  </p>
                  <p>
                    That’s the heart of Children Universe. Here in Southwest
                    Philadelphia, we believe childhood deserves space for
                    curiosity, kindness, and the everyday magic of play. Every
                    family, every background, and every little personality
                    belongs.
                  </p>
                  <div className="owner">
                    <div className="owner-mark" aria-hidden="true">
                      M<span>♡</span>
                    </div>
                    <div>
                      <strong>Mama Sy</strong>
                      <span>Owner, Children Universe</span>
                    </div>
                  </div>
                  <a className="text-link" href="#visit">
                    Let’s get to know each other <span className="link-line" />
                  </a>
                </div>
              </div>
            </section>

            <section
              className="learning section-pad"
              id="learning"
              aria-labelledby="learning-title"
            >
              <div className="container">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">PLAY IS A WONDERFUL TEACHER.</p>
                    <h2 id="learning-title">
                      So many ways
                      <br />
                      to <em>bloom.</em>
                    </h2>
                  </div>
                  <p>
                    Every child brings their own spark.
                    <br />
                    We believe in giving it room to shine.
                  </p>
                </div>
                <div className="learning-grid">
                  <article className="learning-card card-peach">
                    <div className="card-topline">
                      <span>THE JOY OF DISCOVERY</span>
                      <IonIcon aria-hidden="true" icon={sparklesOutline} />
                    </div>
                    <div
                      className="learning-illustration blocks"
                      aria-hidden="true"
                    >
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <h3>Curious little minds</h3>
                    <p>
                      Building, sorting, wondering “why.” Play invites children
                      to explore ideas and find their own wonderful answers.
                    </p>
                    <span className="card-caption">Wonder. Try. Discover.</span>
                  </article>
                  <article className="learning-card card-lavender">
                    <div className="card-topline">
                      <span>THE MAGIC OF EXPRESSION</span>
                      <IonIcon aria-hidden="true" icon={musicalNotesOutline} />
                    </div>
                    <div
                      className="learning-illustration rainbow"
                      aria-hidden="true"
                    >
                      <span />
                      <span />
                      <span />
                    </div>
                    <h3>Big imaginations</h3>
                    <p>
                      A story, a song, a splash of color. Creativity gives
                      little people so many ways to share what’s in their world.
                    </p>
                    <span className="card-caption">
                      Create. Imagine. Express.
                    </span>
                  </article>
                  <article className="learning-card card-sage">
                    <div className="card-topline">
                      <span>THE BEAUTY OF BELONGING</span>
                      <IonIcon aria-hidden="true" icon={heartOutline} />
                    </div>
                    <div className="learning-illustration flower-illustration">
                      <Flower />
                    </div>
                    <h3>Kind little hearts</h3>
                    <p>
                      Taking turns, helping a friend, celebrating a small win.
                      Connection is where confidence begins to grow.
                    </p>
                    <span className="card-caption">Connect. Care. Grow.</span>
                  </article>
                </div>
                <div className="learning-footer">
                  <span>A little one with a big personality?</span>
                  <button className="text-link" onClick={openVisit}>
                    Let’s talk about their next chapter{" "}
                    <span className="link-line" />
                  </button>
                </div>
              </div>
            </section>

            <section
              className="day-section section-pad"
              id="day"
              aria-labelledby="day-title"
            >
              <div className="container">
                <div className="center-heading">
                  <p className="eyebrow">LITTLE MOMENTS MAKE A BIG DAY.</p>
                  <h2 id="day-title">
                    A day full of <em>discovery.</em>
                  </h2>
                  <p>
                    A glimpse of the rhythms we believe help children thrive.
                    <br />
                    Ask Mama Sy about our current daily routine when you visit.
                  </p>
                </div>
                <div
                  className="day-tabs"
                  role="tablist"
                  aria-label="Explore moments in a day"
                >
                  {dayParts.map((part, i) => (
                    <button
                      key={part.label}
                      id={`day-tab-${i}`}
                      role="tab"
                      aria-selected={day === i}
                      aria-controls={`day-panel-${i}`}
                      tabIndex={day === i ? 0 : -1}
                      onClick={() => setDay(i)}
                      onKeyDown={(event) => {
                        const next =
                          event.key === "ArrowRight"
                            ? (i + 1) % dayParts.length
                            : event.key === "ArrowLeft"
                              ? (i + dayParts.length - 1) % dayParts.length
                              : event.key === "Home"
                                ? 0
                                : event.key === "End"
                                  ? dayParts.length - 1
                                  : -1;
                        if (next !== -1) {
                          event.preventDefault();
                          setDay(next);
                          document.getElementById(`day-tab-${next}`)?.focus();
                        }
                      }}
                    >
                      <IonIcon aria-hidden="true" icon={part.icon} />
                      {part.label}
                    </button>
                  ))}
                </div>
                <div
                  className="day-panel"
                  role="tabpanel"
                  id={`day-panel-${day}`}
                  aria-labelledby={`day-tab-${day}`}
                  tabIndex={0}
                >
                  <img
                    src={dayParts[day].image}
                    width="1000"
                    height="667"
                    alt={dayParts[day].alt}
                    loading="lazy"
                  />
                  <div className="day-copy">
                    <span className="eyebrow">{dayParts[day].tag}</span>
                    <h3>{dayParts[day].title}</h3>
                    <p>{dayParts[day].body}</p>
                    <span className="handwritten">
                      Room to just be little.
                      <svg viewBox="0 0 220 12" aria-hidden="true">
                        <path d="M2 8Q110-1 218 8" />
                      </svg>
                    </span>
                  </div>
                </div>
                <p className="photo-note">
                  A little visual inspiration. Photos are illustrative, not
                  images of our daycare.
                </p>
              </div>
            </section>

            <Suspense fallback={<div className="activities-loading" />}>
              <ActivityGallery />
            </Suspense>
            <section className="hello-banner">
              <div className="container hello-inner">
                <Sun />
                <div>
                  <p className="eyebrow">YOUR FAMILY’S NEXT CHAPTER</p>
                  <h2>
                    It starts with <em>hello.</em>
                  </h2>
                </div>
                <IonButton className="button" onClick={openVisit}>
                  Meet Mama Sy{" "}
                  <IonIcon
                    aria-hidden="true"
                    slot="start"
                    icon={chatbubbleEllipsesOutline}
                  />
                </IonButton>
              </div>
            </section>

            <section
              className="faq-section section-pad"
              id="questions"
              aria-labelledby="faq-title"
            >
              <div className="container faq-grid">
                <div>
                  <p className="eyebrow">A FEW THINGS YOU MIGHT WONDER.</p>
                  <h2 id="faq-title">
                    Big questions.
                    <br />
                    <em>Let’s talk.</em>
                  </h2>
                  <p>
                    Finding your child’s place is personal.
                    <br />
                    We’re here for the conversation.
                  </p>
                  <a className="phone-link" href={`tel:${PHONE}`}>
                    <IonIcon aria-hidden="true" icon={callOutline} />
                    202 492 4898
                  </a>
                </div>
                <div className="faq-list">
                  {faqs.map((faq) => (
                    <details key={faq.q}>
                      <summary>
                        {faq.q}
                        <span className="faq-plus" aria-hidden="true" />
                      </summary>
                      <p>{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>

            <section
              className="visit-section"
              id="visit"
              aria-labelledby="visit-title"
            >
              <div className="container visit-grid">
                <div className="visit-copy">
                  <p className="eyebrow">OUR LITTLE CORNER OF THE UNIVERSE.</p>
                  <h2 id="visit-title">
                    Close to home.
                    <br />
                    <em>Close to the heart.</em>
                  </h2>
                  <p>
                    Come meet Mama Sy, bring your questions,
                    <br className="desktop-break" /> and picture your little one
                    here.
                  </p>
                  <address>
                    <IonIcon aria-hidden="true" icon={locationOutline} />
                    <span>
                      2919 S 67th St
                      <br />
                      Philadelphia, PA 19142
                    </span>
                  </address>
                  <a className="visit-phone" href={`tel:${PHONE}`}>
                    <IonIcon aria-hidden="true" icon={callOutline} />
                    202 492 4898
                  </a>
                  <div className="visit-actions">
                    <IonButton
                      className="button button-peach"
                      onClick={openVisit}
                    >
                      Let’s plan your visit
                    </IonButton>
                    <a href={MAP} target="_blank" rel="noreferrer">
                      Get directions
                    </a>
                  </div>
                  <p className="visit-small">
                    Visits are by arrangement. Call or text to find a time.
                  </p>
                </div>
                <div className="map-card">
                  <div className="map-art" aria-hidden="true">
                    <svg
                      viewBox="0 0 600 460"
                      preserveAspectRatio="xMidYMid slice"
                    >
                      <rect width="600" height="460" fill="#e5e9de" />
                      <g fill="#d4dfc7">
                        <path d="M0 0h130v90H0zM420 260h180v200H420zM0 330h140v130H0zM330 0h270v90H330z" />
                      </g>
                      <g stroke="#fbfaf5" strokeWidth="21" fill="none">
                        <path d="M-20 155L640 490M-20 20L640 355M160-30L-20 345M310-30L70 490M470-30L230 490M640-30L400 490M-30 285L380-10M90 490L640 90" />
                      </g>
                      <g stroke="#c7d1bd" strokeWidth="2" fill="none">
                        <path d="M-20 155L640 490M-20 20L640 355M310-30L70 490M470-30L230 490M640-30L400 490" />
                      </g>
                      <text
                        x="377"
                        y="370"
                        fill="#6c7c60"
                        fontSize="13"
                        transform="rotate(-63 377 370)"
                      >
                        S 67TH ST
                      </text>
                      <text
                        x="63"
                        y="221"
                        fill="#6c7c60"
                        fontSize="12"
                        transform="rotate(27 63 221)"
                      >
                        ELMWOOD AVE
                      </text>
                    </svg>
                  </div>
                  <div className="map-pin">
                    <Logo />
                    <span>Our little universe</span>
                    <IonIcon aria-hidden="true" icon={locationOutline} />
                  </div>
                  <a
                    href={MAP}
                    className="map-bottom"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      <strong>Southwest Philadelphia</strong>
                      <span>2919 S 67th St · PA 19142</span>
                    </span>
                    <span className="map-open">
                      Open map{" "}
                      <IonIcon aria-hidden="true" icon={locationOutline} />
                    </span>
                  </a>
                  <span className="map-disclaimer">
                    Neighborhood illustration · Open map for exact directions
                  </span>
                </div>
              </div>
            </section>
          </main>
          <footer className="site-footer">
            <div className="container footer-top">
              <Logo />
              <p>
                Little people. Big possibilities.
                <br />
                <span>A little wonder. A lot of love.</span>
              </p>
              <a href={`tel:${PHONE}`} className="footer-call">
                <IonIcon aria-hidden="true" icon={callOutline} />
                Say hello to Mama Sy
              </a>
            </div>
            <div className="container footer-bottom">
              <span>
                © {new Date().getFullYear()} Children Universe. Made for little
                wonders.
              </span>
              <div>
                <button onClick={() => setPrivacyOpen(true)}>
                  Privacy & photo credits
                </button>
                <a href="/admin">Mama Sy’s studio</a>
                <a href="#home">Back to the top</a>
              </div>
            </div>
          </footer>
          <div className="mobile-contact">
            <a href={`tel:${PHONE}`}>
              <IonIcon aria-hidden="true" icon={callOutline} />
              Call Mama Sy
            </a>
            <button onClick={openVisit}>
              <IonIcon aria-hidden="true" icon={sunnyOutline} />
              Plan a visit
            </button>
          </div>
        </IonContent>

        <IonModal
          ref={modal}
          isOpen={visitOpen}
          onDidDismiss={() => setVisitOpen(false)}
          className="visit-modal"
          aria-labelledby="visit-modal-title"
        >
          <div className="modal-body">
            <button
              className="modal-close"
              aria-label="Close visit planner"
              onClick={() => setVisitOpen(false)}
            >
              <IonIcon aria-hidden="true" icon={closeOutline} />
            </button>
            <Sun className="modal-sun" />
            <p className="eyebrow">A LITTLE HELLO GOES A LONG WAY.</p>
            <h2 id="visit-modal-title">
              {prepared ? "Ready to say hello." : "Let’s meet your family."}
            </h2>
            {prepared ? (
              <div className="prepared-message">
                <p>
                  Your message is ready. Send it to Mama Sy to ask about a
                  visit. Your visit is confirmed only when she replies.
                </p>
                <label htmlFor="message-preview">Your message</label>
                <textarea
                  id="message-preview"
                  readOnly
                  value={prepared}
                  rows={7}
                />
                <IonButton
                  className="button"
                  href={`sms:${PHONE}${/iPad|iPhone|iPod/.test(navigator.userAgent) ? "&" : "?"}body=${encodeURIComponent(prepared)}`}
                >
                  <IonIcon
                    aria-hidden="true"
                    slot="start"
                    icon={chatbubbleEllipsesOutline}
                  />
                  Open text message
                </IonButton>
                <button className="copy-button" onClick={copyMessage}>
                  <IonIcon aria-hidden="true" icon={copyOutline} />
                  Copy message instead
                </button>
                <p className="copy-status" role="status">
                  {copyStatus}
                </p>
                <p className="form-fine">
                  On a computer? Copy this message and text it from your phone
                  to <a href={`tel:${PHONE}`}>202 492 4898</a>.
                </p>
                <button
                  className="text-link"
                  onClick={() => {
                    setPrepared("");
                    setCopyStatus("");
                  }}
                >
                  Edit your details
                </button>
              </div>
            ) : (
              <>
                <p className="modal-intro">
                  Tell Mama Sy a little about your family. We’ll prepare a text
                  for you to send directly to her.
                </p>
                <form onSubmit={prepareMessage}>
                  <label htmlFor="parent-name">
                    Your first name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="parent-name"
                    name="name"
                    value={details.name}
                    onChange={(event) =>
                      setDetails({ ...details, name: event.target.value })
                    }
                    autoComplete="given-name"
                    maxLength={60}
                    placeholder="What should we call you?"
                    required
                    pattern=".*\S.*"
                  />
                  <div className="form-row">
                    <div>
                      <label htmlFor="child-age">
                        Your child’s age <span aria-hidden="true">*</span>
                      </label>
                      <select
                        id="child-age"
                        name="age"
                        required
                        value={details.age}
                        onChange={(event) =>
                          setDetails({ ...details, age: event.target.value })
                        }
                      >
                        <option value="" disabled>
                          Select an age
                        </option>
                        <option>under 1 year old</option>
                        <option>1 year old</option>
                        <option>2 years old</option>
                        <option>3 years old</option>
                        <option>4 years old</option>
                        <option>5 years or older</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="visit-date">
                        Preferred day <span>(optional)</span>
                      </label>
                      <input
                        id="visit-date"
                        name="date"
                        value={details.date}
                        onChange={(event) =>
                          setDetails({ ...details, date: event.target.value })
                        }
                        type="date"
                        min={minimumDate}
                      />
                    </div>
                  </div>
                  <label htmlFor="visit-note">
                    Anything you’d like to ask? <span>(optional)</span>
                  </label>
                  <textarea
                    id="visit-note"
                    name="note"
                    value={details.note}
                    onChange={(event) =>
                      setDetails({ ...details, note: event.target.value })
                    }
                    rows={3}
                    maxLength={400}
                    placeholder="Care needs, schedules, or a question for Mama Sy…"
                  />
                  <label className="consent">
                    <input
                      type="checkbox"
                      required
                      checked={details.consent}
                      onChange={(event) =>
                        setDetails({
                          ...details,
                          consent: event.target.checked,
                        })
                      }
                    />
                    <span>
                      I understand this is a request. Mama Sy will confirm
                      availability and a visit time.
                    </span>
                  </label>
                  <IonButton type="submit" className="button">
                    Prepare my text{" "}
                    <IonIcon
                      aria-hidden="true"
                      slot="start"
                      icon={chatbubbleEllipsesOutline}
                    />
                  </IonButton>
                  <p className="form-fine">
                    <IonIcon aria-hidden="true" icon={checkmarkOutline} />
                    Nothing is submitted or saved by this website. You choose
                    when to send your text.
                  </p>
                </form>
              </>
            )}
          </div>
        </IonModal>

        <IonModal
          isOpen={privacyOpen}
          onDidDismiss={() => setPrivacyOpen(false)}
          className="visit-modal privacy-modal"
          aria-labelledby="privacy-title"
        >
          <div className="modal-body">
            <button
              className="modal-close"
              aria-label="Close privacy information"
              onClick={() => setPrivacyOpen(false)}
            >
              <IonIcon aria-hidden="true" icon={closeOutline} />
            </button>
            <p className="eyebrow">SIMPLE & TRANSPARENT</p>
            <h2 id="privacy-title">Privacy & photo credits</h2>
            <h3>Your information</h3>
            <p>
              This site does not use advertising trackers, analytics cookies, or
              a contact database. The visit planner prepares a message in your
              browser. It does not send or store your details. Sending a text
              opens your device’s messaging app; your messaging provider’s terms
              and rates apply.
            </p>
            <p>
              Firebase serves this website and its activity gallery. Only the
              authorized owner signs in to manage content; visitors do not need
              an account. Firebase may process standard technical request
              information. Map links open Google Maps. These providers have
              their own privacy policies.
            </p>
            <h3>About the photography</h3>
            <p>
              The classroom photo labeled “Inside Children Universe” and the
              activities labeled “Shared by Mama Sy” are media supplied for this
              public website. The welcome photo, day explorer, and cards labeled
              “Illustrative inspiration” use stock photography. Mama Sy can
              update or remove shared activities in her studio.
            </p>
            <p>
              Illustrative photography is from Pexels, including{" "}
              <a
                href="https://www.pexels.com/photo/focused-multiethnic-kids-creating-paintings-with-watercolors-5063465/"
                target="_blank"
                rel="noreferrer"
              >
                children painting together
              </a>
              ,{" "}
              <a
                href="https://www.pexels.com/photo/teachers-with-their-pupils-in-a-classroom-8422126/"
                target="_blank"
                rel="noreferrer"
              >
                a shared classroom moment
              </a>
              , and{" "}
              <a
                href="https://www.pexels.com/photo/children-in-a-classroom-8363783/"
                target="_blank"
                rel="noreferrer"
              >
                learning with friends
              </a>
              . Used under the{" "}
              <a
                href="https://www.pexels.com/license/"
                target="_blank"
                rel="noreferrer"
              >
                Pexels license
              </a>
              . Photo source links for all stock images are also included in our
              source repository.
            </p>
            <h3>Questions?</h3>
            <p>
              Contact Mama Sy at <a href={`tel:${PHONE}`}>202 492 4898</a>.
            </p>
          </div>
        </IonModal>
      </IonPage>
    </IonApp>
  );
}
