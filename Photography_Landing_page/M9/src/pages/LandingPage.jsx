import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import FloatingCart from '../components/FloatingCart';
import Sidebar from '../components/Sidebar';
import EventPage from './EventPage';
import {
  getCustomerEmail,
  getHomeLandingUrl,
  getLoginRedirectUrl,
  getRegisterRedirectUrl,
  getUserDashboardUrl,
  isCustomerAuthenticated,
  signOutCustomer,
  subscribeAuthChanges,
} from '../utils/dashboardUrl';

const pub = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

const SLIDES = [
  {
    src: pub('/event%20landing%20page/wedding.jpg'),
    pos: '66% 24%',
    kick: 'Ceremonies',
    title: 'Traditional Weddings',
    desc: 'Silks, jewellery, rituals and every family group, photographed with time and care.',
  },
  {
    src: pub('/event%20landing%20page/camera.jpg'),
    pos: '54% 24%',
    kick: 'Cinematic coverage',
    title: 'Wedding Films',
    desc: 'Gimbal-smooth film of the ceremony, the reception and the quiet moments between.',
  },
  {
    src: pub('/event%20landing%20page/maternity.jpg'),
    pos: '63% 22%',
    kick: 'Maternity',
    title: 'Maternity Stories',
    desc: 'Relaxed outdoor sessions in soft light, for the months before your family grows.',
  },
  {
    src: pub('/event%20landing%20page/album.jpg'),
    pos: '60% 52%',
    kick: 'Keepsakes',
    title: 'Printed Albums',
    desc: 'Your favourite frames, chosen with you and printed to keep for the next generation.',
  },
];

const EZ = 'cubic-bezier(.77,0,.18,1)';
const EO = 'cubic-bezier(.2,.7,.2,1)';

export default function LandingPage() {
  const location = useLocation();
  const heroRef = useRef(null);
  const bgRef = useRef(null);
  const cardsRef = useRef(null);
  const fillRef = useRef(null);
  const kickRef = useRef(null);
  const ttlRef = useRef(null);
  const descRef = useRef(null);
  const ctaRef = useRef(null);
  const numRef = useRef(null);
  const eventsRef = useRef(null);

  const [showCart, setShowCart] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(() => isCustomerAuthenticated());
  const profileWrapRef = useRef(null);
  const profileCloseTimerRef = useRef(null);

  useEffect(() => {
    const syncAuth = () => setIsSignedIn(isCustomerAuthenticated());
    syncAuth();
    return subscribeAuthChanges(syncAuth);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileWrapRef.current && !profileWrapRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
      clearTimeout(profileCloseTimerRef.current);
    };
  }, []);

  const openProfileMenu = () => {
    clearTimeout(profileCloseTimerRef.current);
    setProfileMenuOpen(true);
  };

  const scheduleCloseProfileMenu = () => {
    clearTimeout(profileCloseTimerRef.current);
    profileCloseTimerRef.current = setTimeout(() => setProfileMenuOpen(false), 160);
  };

  const currentReturnPath =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}${window.location.hash}`
      : '/m9/';
  const customerEmail = isSignedIn ? getCustomerEmail() : '';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll to #events if navigated back from booking steps (e.g. /#events)
  useEffect(() => {
    if (location.hash === '#events' && eventsRef.current) {
      eventsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  // Show FloatingCart only once scrolled past the hero into the bottom Event selection section
  useEffect(() => {
    const el = eventsRef.current;
    if (!el) return;
    if (typeof IntersectionObserver !== 'undefined') {
      const obs = new IntersectionObserver(
        ([entry]) => setShowCart(entry.isIntersecting),
        { threshold: 0.15 }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }
    const checkScroll = () => {
      const rect = el.getBoundingClientRect();
      setShowCart(rect.top < window.innerHeight * 0.85);
    };
    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  // Hero carousel logic (matching the original hero slider)
  useEffect(() => {
    const hero = heroRef.current;
    const bg = bgRef.current;
    const cards = cardsRef.current;
    const fill = fillRef.current;
    if (!hero || !bg || !cards || !fill) return;

    const D = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
    const els = [kickRef.current, ttlRef.current, descRef.current, ctaRef.current, numRef.current].filter(Boolean);
    const url = (i) => `url("${SLIDES[i].src}")`;

    let order = [0, 1, 2, 3];
    let busy = false;
    let bar = null;
    let destroyed = false;

    function mk(i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'm9-card';
      b.dataset.i = String(i);
      b.setAttribute('aria-label', `Show ${SLIDES[i].title}`);
      b.style.backgroundImage = url(i);
      b.style.backgroundPosition = SLIDES[i].pos || 'center 30%';
      b.innerHTML = `<span><small>${SLIDES[i].kick}</small><b>${SLIDES[i].title}</b></span>`;
      b.onclick = () => go(i);
      return b;
    }

    function paint() {
      const s = SLIDES[order[0]];
      if (kickRef.current) kickRef.current.textContent = s.kick;
      if (ttlRef.current) ttlRef.current.textContent = s.title;
      if (descRef.current) descRef.current.textContent = s.desc;
      if (numRef.current) numRef.current.textContent = String(order[0] + 1).padStart(2, '0');
    }

    function textIn() {
      els.forEach((e, n) => {
        e.animate(
          [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700 * D, delay: n * 90 * D, easing: EO, fill: 'backwards' }
        );
      });
    }

    function play() {
      if (!D || destroyed) return;
      if (bar) bar.cancel();
      bar = fill.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: 5000, easing: 'linear', fill: 'forwards' }
      );
      bar.onfinish = () => {
        if (!destroyed) go(order[1]);
      };
    }

    function go(t) {
      if (busy || t === order[0] || destroyed) return;
      busy = true;
      if (bar) bar.cancel();

      const outs = els.map((e) =>
        e.animate(
          [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-18px)' }],
          { duration: 380 * D, easing: 'ease-in', fill: 'forwards' }
        )
      );

      const kids = [...cards.children];
      const from = kids.find((c) => +c.dataset.i === t);
      if (!from) {
        busy = false;
        return;
      }

      const hr = hero.getBoundingClientRect();
      const fr = from.getBoundingClientRect();
      const old = {};
      kids.forEach((c) => {
        if (c !== from) old[c.dataset.i] = c.getBoundingClientRect().left;
      });

      const idx = order.indexOf(t);
      const no = order.slice(idx).concat(order.slice(0, idx));

      const ov = document.createElement('div');
      ov.className = 'm9-ov';
      ov.style.backgroundImage = url(t);
      ov.style.backgroundPosition = SLIDES[t].pos || 'center 30%';
      const L = fr.left - hr.left;
      const T = fr.top - hr.top;
      Object.assign(ov.style, {
        left: `${L}px`,
        top: `${T}px`,
        width: `${fr.width}px`,
        height: `${fr.height}px`,
        borderRadius: '14px',
      });
      hero.append(ov);

      no.slice(1).forEach((i) => {
        const el = kids.find((c) => +c.dataset.i === i && c !== from);
        cards.append(el || mk(i));
      });
      from.remove();

      [...cards.children].forEach((el) => {
        const i = el.dataset.i;
        if (old[i] != null) {
          const dx = old[i] - el.getBoundingClientRect().left;
          if (dx) {
            el.animate(
              [{ transform: `translateX(${dx}px)` }, { transform: 'none' }],
              { duration: 900 * D, delay: 150 * D, easing: EZ }
            );
          }
        } else {
          el.animate(
            [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }],
            { duration: 700 * D, delay: 500 * D, easing: EO, fill: 'backwards' }
          );
        }
      });

      ov.animate(
        [
          { left: `${L}px`, top: `${T}px`, width: `${fr.width}px`, height: `${fr.height}px`, borderRadius: '14px' },
          { left: '0px', top: '0px', width: `${hr.width}px`, height: `${hr.height}px`, borderRadius: '0px' },
        ],
        { duration: 1000 * D, easing: EZ, fill: 'forwards' }
      ).finished.then(() => {
        if (destroyed) return;
        order = no;
        bg.style.backgroundImage = url(t);
        bg.style.backgroundPosition = SLIDES[t].pos || 'center 30%';
        ov.remove();
        outs.forEach((o) => o.cancel());
        paint();
        textIn();
        busy = false;
        play();
      });
    }

    const prevBtn = hero.querySelector('#m9-prev');
    const nxtBtn = hero.querySelector('#m9-nxt');
    if (nxtBtn) nxtBtn.onclick = () => go(order[1]);
    if (prevBtn) prevBtn.onclick = () => go(order[order.length - 1]);

    cards.innerHTML = '';
    bg.style.backgroundImage = url(0);
    bg.style.backgroundPosition = SLIDES[0].pos || 'center 30%';
    order.slice(1).forEach((i) => cards.append(mk(i)));
    paint();
    textIn();
    play();

    return () => {
      destroyed = true;
      if (bar) bar.cancel();
      cards.innerHTML = '';
      hero.querySelectorAll('.m9-ov').forEach((el) => el.remove());
    };
  }, []);

  const scrollToEvents = (e) => {
    e.preventDefault();
    eventsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" style={{ background: '#FFFFFF', minHeight: '100vh' }}>
      <header className={`m9-landing-header${isScrolled ? ' is-scrolled' : ''}`}>
        <a className="m9-logo" href={getHomeLandingUrl()} aria-label="Memories 9">
          <img src={pub('/memories-9-logo.png')} alt="Memories 9" className="m9-logo-img" />
        </a>
        <nav aria-label="Main" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <a href="#events" onClick={scrollToEvents}>Book a date</a>
          <div
            ref={profileWrapRef}
            className={`m9-profile-wrap${profileMenuOpen ? ' is-open' : ''}`}
            onMouseEnter={openProfileMenu}
            onMouseLeave={scheduleCloseProfileMenu}
          >
            <button
              type="button"
              className="m9-profile-btn"
              aria-label="Account menu"
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              onClick={() => setProfileMenuOpen((v) => !v)}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            {profileMenuOpen && (
              <div className="m9-profile-popover" role="menu" aria-label="Account options">
                <div className="m9-profile-popover-head">
                  {isSignedIn ? (
                    <>
                      <p className="m9-profile-popover-title">Welcome back</p>
                      <p className="m9-profile-popover-sub">{customerEmail || 'Signed in to Memories 9'}</p>
                    </>
                  ) : (
                    <>
                      <p className="m9-profile-popover-title">Welcome to Memories 9</p>
                      <p className="m9-profile-popover-sub">Sign in to access your account</p>
                    </>
                  )}
                </div>
                <div className="m9-profile-popover-list">
                  {isSignedIn ? (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        className="m9-profile-popover-item"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          window.location.assign(getUserDashboardUrl('overview'));
                        }}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="3" width="7" height="9" rx="1" />
                          <rect x="14" y="3" width="7" height="5" rx="1" />
                          <rect x="14" y="12" width="7" height="9" rx="1" />
                          <rect x="3" y="16" width="7" height="5" rx="1" />
                        </svg>
                        <span>User Dashboard</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="m9-profile-popover-item"
                        onClick={() => {
                          signOutCustomer();
                          setIsSignedIn(false);
                          setProfileMenuOpen(false);
                          window.location.assign(getHomeLandingUrl());
                        }}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        className="m9-profile-popover-item"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          window.location.assign(getLoginRedirectUrl(currentReturnPath));
                        }}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                          <polyline points="10 17 15 12 10 7" />
                          <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>
                        <span>Log In</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="m9-profile-popover-item"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          window.location.assign(getRegisterRedirectUrl(currentReturnPath));
                        }}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <line x1="19" y1="8" x2="19" y2="14" />
                          <line x1="22" y1="11" x2="16" y2="11" />
                        </svg>
                        <span>Register</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      <main>
        <div className="m9-hero" ref={heroRef} role="region" aria-label="What we shoot">
          <div className="m9-bg" ref={bgRef} />
          <div className="m9-shade" />
          <div className="m9-txt" aria-live="polite">
            <p className="m9-kick" ref={kickRef} />
            <h1 ref={ttlRef} />
            <p className="m9-desc" ref={descRef} />
            <a className="m9-cta" ref={ctaRef} href="#events" onClick={scrollToEvents}>
              <i />
              Get Started
            </a>
            <div className="m9-scroll-wrap">
              <a
                className="m9-scroll-down"
                href="#events"
                onClick={scrollToEvents}
                aria-label="Scroll down to events"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 7 12 13 18 7" />
                  <polyline points="6 13 12 19 18 13" />
                </svg>
                <span>Scroll down</span>
              </a>
            </div>
          </div>
          <div className="m9-cards" ref={cardsRef} />
          <div className="m9-ctrl">
            <button id="m9-prev" type="button" aria-label="Previous slide">&#8249;</button>
            <button id="m9-nxt" type="button" aria-label="Next slide">&#8250;</button>
            <div className="m9-bar"><i ref={fillRef} /></div>
          </div>
          <div className="m9-num" ref={numRef}>01</div>
        </div>
      </main>

      <section id="events" ref={eventsRef} className="m9-events-section">
        <Sidebar currentPath="/#events" sticky />
        <div className="m9-events-content">
          <PageHeader path="/event-booking-experience" />
          <EventPage />
        </div>
      </section>

      {showCart && <FloatingCart />}
    </div>
  );
}
