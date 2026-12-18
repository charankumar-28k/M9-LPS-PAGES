import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  getCustomerEmail,
  getHomeLandingUrl,
  getLoginRedirectUrl,
  getRegisterRedirectUrl,
  getUserDashboardUrl,
  isCustomerAuthenticated,
  redirectToLogin,
  signOutCustomer,
  subscribeAuthChanges,
} from '../utils/dashboardUrl';

const MEGA_MENUS = {
  Shop: {
    cols: [
      {
        heading: 'Shop by Product',
        items: [
          ['Photo Frames', '/shop?cat=Frames'],
          ['Photo Calendars', '/shop?cat=Calendars'],
          ['Premium Albums', '/shop?cat=Albums'],
          ['Photo Prints', '/shop?q=prints'],
          ['Polaroids', '/shop?cat=Polaroids'],
          ['Shop All Products', '/shop', true],
        ],
      },
      {
        heading: 'Combos & Sets',
        items: [
          ['Family Memories Combo', '/shop?cat=Combos&q=Family%20Memories'],
          ['Memory Starter Combos', '/shop?cat=Combos&q=Memory%20Starter'],
          ["Teacher's Memories Combos", "/shop?cat=Combos&q=Teacher's%20Memories"],
          ['Signature Collection Combos', '/shop?cat=Combos&q=Signature%20Collection'],
          ['My Gang Combos', '/shop?cat=Combos&q=My%20Gang'],
        ],
      },
      {
        heading: 'My Shopping',
        items: [
          ['My Wishlist', '/wishlist'],
          ['My Cart', '/cart'],
          ['My Orders', 'orders', false, true],
          ['Order Tracking', 'orders', false, true],
        ],
      },
    ],
    feat: {
      img: './images/product-13-a3-premium-album.jpg',
      title: 'Premium Albums',
      desc: 'Turn your favourite photographs into timeless albums.',
      cta: 'Shop Now',
      to: '/shop?cat=Albums',
    },
  },
  Collections: {
    cols: [
      {
        heading: 'By Occasion',
        items: [
          ['Wedding Memories', '/shop?occasion=wedding'],
          ['Maternity & Baby Milestones', '/shop?occasion=maternity'],
          ['Newborn Memories', '/shop?occasion=newborn'],
          ['Family & Anniversary', '/shop?occasion=family'],
          ['Puberty Memories', '/shop?occasion=puberty'],
        ],
      },
      {
        heading: 'Celebrate & Learn',
        items: [
          ['Festival Memories', '/shop?occasion=festival'],
          ['Celebration Memories', '/shop?occasion=celebration'],
          ['Academic Memories', '/shop?occasion=academic'],
          ['Corporate Memories', '/shop?occasion=corporate'],
          ['All Collections', '/collections', true],
        ],
      },
    ],
    feat: {
      img: './images/occasion-wedding.jpg',
      title: 'Wedding Memories',
      desc: 'Preserve every ritual, rhythm and smile.',
      cta: 'Explore Wedding Collection',
      to: '/shop?occasion=wedding',
    },
  },
  'About Us': {
    cols: [
      {
        heading: 'Who We Are',
        items: [
          ['Our Story & Craftsmanship', '/about?section=story'],
          ['Milestones Since 2001', '/about?section=milestones'],
          ['Our Promise', '/about?section=promise'],
          ['Customer Stories', '/about?section=stories'],
        ],
      },
      {
        heading: 'Help & Policies',
        items: [
          ['Shipping, Returns & Privacy', '/policies?section=shipping'],
          ['Frequently Asked Questions', '/contact?section=faq'],
          ['Contact Us', '/contact'],
        ],
      },
    ],
    feat: {
      img: './images/product-25-suitcase-type-album.jpg',
      title: 'Since 2001',
      desc: 'Quality, creativity and thoughtful craftsmanship.',
      cta: 'Discover Our Story',
      to: '/about?section=milestones',
    },
  },
};

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { wishlistIds, cartCount } = useStore();
  const [isSignedIn, setIsSignedIn] = useState(() => isCustomerAuthenticated());
  const customerEmail = isSignedIn ? getCustomerEmail() : '';

  const [openMenu, setOpenMenu] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const headerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const profileCloseTimerRef = useRef(null);

  const path = location.pathname;
  const isHome = path === '/' || path === '/index';
  const isActive = (target) => {
    if (target === '/') return path === '/' || path === '/index';
    return path === target;
  };

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 24);
      if (isHome) {
        const heroEl = document.getElementById('hero');
        const threshold = heroEl ? Math.max(heroEl.offsetHeight - 80, 200) : 520;
        setOverHero(y < threshold);
      } else {
        setOverHero(false);
      }
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [isHome, path]);

  useEffect(() => {
    const syncAuth = () => setIsSignedIn(isCustomerAuthenticated());
    syncAuth();
    return subscribeAuthChanges(syncAuth);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null);
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
      clearTimeout(closeTimerRef.current);
      clearTimeout(profileCloseTimerRef.current);
    };
  }, []);

  const showMenu = (key) => {
    clearTimeout(closeTimerRef.current);
    setProfileMenuOpen(false);
    setOpenMenu(key);
  };

  const scheduleClose = () => {
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpenMenu(null), 160);
  };

  const openProfileMenu = () => {
    clearTimeout(profileCloseTimerRef.current);
    setOpenMenu(null);
    setProfileMenuOpen(true);
  };

  const scheduleCloseProfileMenu = () => {
    clearTimeout(profileCloseTimerRef.current);
    profileCloseTimerRef.current = setTimeout(() => setProfileMenuOpen(false), 160);
  };

  const currentReturnPath =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}${window.location.hash}`
      : '/products/';

  const isHeroGlass = isHome && overHero && !openMenu && !mobileMenuOpen;

  const linkClass = (active) => {
    if (isHeroGlass) {
      return `m9-prod-nav-link pb-1 border-b-2 transition-colors duration-200 whitespace-nowrap${active ? ' is-active' : ''}`;
    }
    return active
      ? 'text-primary font-semibold border-b-2 border-primary pb-1 hover:text-primary transition-colors duration-200 whitespace-nowrap'
      : 'text-on-surface-variant hover:text-primary transition-colors duration-200 whitespace-nowrap pb-1 border-b-2 border-transparent';
  };

  const activeMega = openMenu ? MEGA_MENUS[openMenu] : null;
  const headerStateClass = isHeroGlass
    ? scrolled
      ? 'is-hero is-hero-glass'
      : 'is-hero is-hero-clear'
    : 'is-light-glass';

  return (
    <header
      ref={headerRef}
      className={`m9-prod-header ${headerStateClass}`}
    >
      <div className="flex justify-between items-center w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4">
        <div className="flex items-center gap-6 lg:gap-10">
          <a
            className="m9-prod-brand whitespace-nowrap transition-colors duration-200"
            href={getHomeLandingUrl()}
            aria-label="Memories 9 Home"
          >
            Memories 9
          </a>

          <nav className="relative hidden md:flex items-center gap-6 lg:gap-7 font-label-lg text-label-lg">
            <Link
              aria-current={isActive('/') ? 'page' : undefined}
              className={linkClass(isActive('/'))}
              to="/"
              onMouseEnter={() => setOpenMenu(null)}
            >
              Home
            </Link>

            {[
              { key: 'Shop', to: '/shop' },
              { key: 'Collections', to: '/collections' },
              { key: 'About Us', to: '/about' },
            ].map(({ key, to }) => {
              const active = isActive(to);
              const isOpen = openMenu === key;
              return (
                <div
                  key={key}
                  className="relative flex items-center"
                  onMouseEnter={() => showMenu(key)}
                  onMouseLeave={scheduleClose}
                >
                  <div className="flex items-center gap-1">
                    <Link
                      aria-current={active ? 'page' : undefined}
                      className={`${linkClass(active)} ${isOpen ? 'm9-tab-open' : ''}`}
                      to={to}
                    >
                      {key}
                    </Link>
                    <button
                      type="button"
                      aria-label={`${key} submenu`}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      onClick={(e) => {
                        e.preventDefault();
                        setOpenMenu(isOpen ? null : key);
                      }}
                      className="m9-prod-chevron p-0.5 -mt-0.5 rounded transition-colors duration-200 text-on-surface-variant hover:text-primary"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`lucide lucide-chevron-down w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}

            <Link
              aria-current={isActive('/contact') ? 'page' : undefined}
              className={linkClass(isActive('/contact'))}
              to="/contact"
              onMouseEnter={() => setOpenMenu(null)}
            >
              Contact Us
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="m9-prod-icons flex items-center gap-1.5 sm:gap-3 text-on-surface-variant transition-colors duration-200">
            <button
              aria-label="Search"
              onClick={() => navigate('/search')}
              className="m9-prod-iconbtn p-1.5 rounded-full hover:text-primary hover:bg-surface-container transition-colors duration-200"
              type="button"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21" />
              </svg>
            </button>

            <div
              className={`m9-profile-wrap${profileMenuOpen ? ' is-open' : ''}`}
              onMouseEnter={openProfileMenu}
              onMouseLeave={scheduleCloseProfileMenu}
            >
              <button
                aria-label="Account"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="m9-prod-iconbtn p-1.5 rounded-full hover:text-primary hover:bg-surface-container transition-colors duration-200"
                type="button"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 20.5c.8-4 3.8-6 7.500-6s6.700 2 7.500 6" />
                </svg>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="m9-profile-popover"
                >
                  <div className="m9-profile-popover-head">
                    {isSignedIn ? (
                      <>
                        <p className="m9-profile-popover-title">Welcome back</p>
                        <p className="m9-profile-popover-sub">
                          {customerEmail || 'Signed in to Memories 9'}
                        </p>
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
                          onClick={() => {
                            setProfileMenuOpen(false);
                            window.location.assign(getUserDashboardUrl('overview'));
                          }}
                          className="m9-profile-popover-item"
                        >
                          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                          onClick={() => {
                            const isProtected = [
                              '/wishlist',
                              '/cart',
                              '/checkout',
                              '/order-review',
                              '/payment',
                              '/order-confirmation',
                            ].includes(location.pathname);
                            setProfileMenuOpen(false);
                            if (isProtected) {
                              navigate('/', { replace: true });
                            }
                            signOutCustomer();
                            setIsSignedIn(false);
                          }}
                          className="m9-profile-popover-item"
                        >
                          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                          onClick={() => {
                            setProfileMenuOpen(false);
                            window.location.assign(getLoginRedirectUrl(currentReturnPath));
                          }}
                          className="m9-profile-popover-item"
                        >
                          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                            <polyline points="10 17 15 12 10 7" />
                            <line x1="15" y1="12" x2="3" y2="12" />
                          </svg>
                          <span>Log In</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            window.location.assign(getRegisterRedirectUrl(currentReturnPath));
                          }}
                          className="m9-profile-popover-item"
                        >
                          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

            <button
              aria-label="Wishlist"
              onClick={() => {
                if (!isCustomerAuthenticated()) {
                  redirectToLogin('/wishlist');
                  return;
                }
                navigate('/wishlist');
              }}
              className="m9-prod-iconbtn p-1.5 rounded-full hover:text-primary hover:bg-surface-container transition-colors duration-200 relative"
              type="button"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20S3.500 15 3.500 8.800C3.500 6.100 5.500 4.200 8 4.200c1.700 0 3.200.9 4 2.300.8-1.400 2.300-2.300 4-2.300 2.500 0 4.500 1.900 4.500 4.600C20.500 15 12 20 12 20Z" />
              </svg>
              {isSignedIn && (
                <span className="absolute -top-1 -right-1 bg-[#3F2512] text-white font-label-sm text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              aria-label="Shopping Cart"
              onClick={() => {
                if (!isCustomerAuthenticated()) {
                  redirectToLogin('/cart');
                  return;
                }
                navigate('/cart');
              }}
              className="m9-prod-iconbtn p-1.5 rounded-full hover:text-primary hover:bg-surface-container transition-colors duration-200 relative"
              type="button"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 8h14l-1 12.500H6L5 8Z" />
                <path d="M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500" />
              </svg>
              {isSignedIn && (
                <span
                  id="cart-badge"
                  className="absolute -top-1 -right-1 bg-primary-container text-on-primary font-label-sm text-label-sm w-4 h-4 rounded-full flex items-center justify-center"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <Link
            className="hidden lg:inline-flex bg-primary-container text-on-primary font-label-lg text-label-lg px-5 py-2.5 rounded-lg hover:bg-primary transition-colors duration-200 active:scale-95 whitespace-nowrap"
            to="/collections"
          >
            Explore Collections
          </Link>

          <button
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="m9-prod-mobilebtn md:hidden p-2 rounded-lg border transition-colors duration-200"
            type="button"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-menu"
              aria-hidden="true"
            >
              <path d="M4 12h16" />
              <path d="M4 18h16" />
              <path d="M4 6h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      <div
        className={`m9-mega${activeMega ? ' open' : ''}`}
        role="menu"
        onMouseEnter={() => clearTimeout(closeTimerRef.current)}
        onMouseLeave={scheduleClose}
      >
        {activeMega && (
          <div className="m9-mega-in" style={{ '--cols': activeMega.cols.length }}>
            {activeMega.cols.map((col) => (
              <div key={col.heading}>
                <h4>{col.heading}</h4>
                {col.items.map(([label, to, isAll, isExternalDashboard]) =>
                  isExternalDashboard ? (
                    <a
                      key={label}
                      className={`l ${isAll ? 'all' : ''}`}
                      href={getUserDashboardUrl(to)}
                      onClick={() => setOpenMenu(null)}
                    >
                      {label}
                    </a>
                  ) : (
                    <Link
                      key={label}
                      className={`l ${isAll ? 'all' : ''}`}
                      to={to}
                      onClick={() => setOpenMenu(null)}
                    >
                      {label}
                    </Link>
                  )
                )}
              </div>
            ))}
            <Link
              className="m9-feat"
              to={activeMega.feat.to}
              onClick={() => setOpenMenu(null)}
            >
              <div className="pic">
                <img src={activeMega.feat.img} alt={activeMega.feat.title} />
              </div>
              <div className="t">
                <b>{activeMega.feat.title}</b>
                <p>{activeMega.feat.desc}</p>
                <u>{activeMega.feat.cta} →</u>
              </div>
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8DAC7] bg-[#FBF8F3] px-4 py-4 flex flex-col gap-2 max-h-[calc(100vh-68px)] overflow-y-auto">
          {[
            ['Home', '/', false],
            ['Shop All Products', '/shop', false],
            ['Collections', '/collections', false],
            ['User Dashboard', getUserDashboardUrl('overview'), true],
            ['My Orders', getUserDashboardUrl('orders'), true],
            ['About Us', '/about', false],
            ['Contact Us', '/contact', false],
          ].map(([label, to, isExternal]) =>
            isExternal ? (
              <a
                key={label}
                href={to}
                className="px-3 py-2 rounded-lg text-[#3F2512] hover:bg-[#F3E6D3]/60 font-label-lg text-label-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </a>
            ) : (
              <Link
                key={label}
                to={to}
                className="px-3 py-2 rounded-lg text-[#3F2512] hover:bg-[#F3E6D3]/60 font-label-lg text-label-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </Link>
            )
          )}
        </div>
      )}
    </header>
  );
}
