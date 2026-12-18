import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHomeLandingUrl } from '../utils/dashboardUrl';

export const STEPS = [
  { id: 1, label: 'Event',            path: '/#events' },
  { id: 2, label: 'Services',         path: '/services' },
  { id: 3, label: 'Package & Budget', path: '/deliverables-and-packages' },
  { id: 4, label: 'Details',          path: '/customer-details' },
  { id: 5, label: 'Summary',          path: '/requirements' },
];

export default function Sidebar({ currentPath, sticky = false }) {
  const navigate = useNavigate();
  const currentId = STEPS.find(s => s.path === currentPath)?.id || 1;
  const listRef = useRef(null);
  const stepRefs = useRef({});
  const [scrollState, setScrollState] = useState({ left: false, right: false });

  const syncScrollButtons = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const maxScroll = list.scrollWidth - list.clientWidth;
    setScrollState({
      left: list.scrollLeft > 2,
      right: maxScroll > 2 && list.scrollLeft < maxScroll - 2,
    });
  }, []);

  // Keep the active step centered horizontally inside the mobile/tablet stepper without vertical jumps
  useEffect(() => {
    const list = listRef.current;
    const activeEl = stepRefs.current[currentId];
    if (list && activeEl && list.scrollWidth > list.clientWidth) {
      const targetLeft = activeEl.offsetLeft - list.clientWidth / 2 + activeEl.clientWidth / 2;
      list.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
    const timer = setTimeout(syncScrollButtons, 50);
    window.addEventListener('resize', syncScrollButtons);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', syncScrollButtons);
    };
  }, [currentId, syncScrollButtons]);

  const scrollSteps = (dir) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({ left: dir * 160, behavior: 'smooth' });
  };

  const handleWheel = (e) => {
    const list = listRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      list.scrollLeft += e.deltaY;
    }
  };

  const showScrollArrows = scrollState.left || scrollState.right;

  return (
    <aside className={`m9-sidebar${sticky ? ' m9-sidebar--sticky' : ''}`}>
      <div className="m9-sidebar-brand">
        <a
          href={getHomeLandingUrl()}
          aria-label="Memories 9 Home"
          className="m9-sidebar-brand-left"
          style={{ textDecoration: 'none' }}
        >
          <span style={{
            width: 32, height: 32, borderRadius: '50%', background: '#F9FAFB',
            border: '1px solid #E5E7EB', display: 'inline-flex', alignItems: 'center',
            justifyContent: 'center', color: '#B88846', flexShrink: 0,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>photo_camera</span>
          </span>
          <img src={`${import.meta.env.BASE_URL}memories-9-logo.png`} alt="Memories 9" style={{ height: 24, width: 'auto', display: 'block' }} />
        </a>
        <span className="m9-sidebar-step-counter">Step {currentId} of {STEPS.length}</span>
      </div>

      <div className="m9-sidebar-steps-wrap">
        {showScrollArrows && (
          <button
            type="button"
            className="m9-sidebar-scroll-btn"
            aria-label="Scroll steps left"
            disabled={!scrollState.left}
            onClick={() => scrollSteps(-1)}
            style={{ opacity: scrollState.left ? 1 : 0.35, cursor: scrollState.left ? 'pointer' : 'default' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        <ol ref={listRef} className="m9-sidebar-steps" onScroll={syncScrollButtons} onWheel={handleWheel}>
          {STEPS.map((step, i) => {
            const isActive    = step.id === currentId;
            const isCompleted = step.id < currentId;
            return (
              <React.Fragment key={step.id}>
                <li
                  ref={(el) => { stepRefs.current[step.id] = el; }}
                  className="m9-sidebar-step"
                  onClick={() => step.id <= currentId && navigate(step.path)}
                  style={{
                    cursor: step.id <= currentId ? 'pointer' : 'default',
                    background: isActive ? '#F3F4F6' : 'transparent',
                  }}
                  onMouseEnter={e => { if (!isActive && step.id <= currentId) e.currentTarget.style.background = '#F9FAFB'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  <span
                    className="m9-sidebar-step-circle"
                    style={{
                      border: isActive || isCompleted ? '2px solid #B88846' : '1.5px solid #E5E7EB',
                      background: isActive || isCompleted ? '#B88846' : '#FFFFFF',
                      color: isActive || isCompleted ? '#FFFFFF' : '#6B7280',
                    }}
                  >
                    {isCompleted
                      ? <span className="material-symbols-outlined" style={{ fontSize: 15 }}>check</span>
                      : step.id}
                  </span>
                  <span
                    className="m9-sidebar-step-label"
                    style={{
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? '#111827' : isCompleted ? '#374151' : '#6B7280',
                    }}
                  >
                    {step.label}
                  </span>
                </li>
                {i < STEPS.length - 1 && (
                  <li
                    className="m9-sidebar-connector"
                    style={{
                      background: step.id < currentId ? '#B88846' : '#E5E7EB',
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </ol>

        {showScrollArrows && (
          <button
            type="button"
            className="m9-sidebar-scroll-btn"
            aria-label="Scroll steps right"
            disabled={!scrollState.right}
            onClick={() => scrollSteps(1)}
            style={{ opacity: scrollState.right ? 1 : 0.35, cursor: scrollState.right ? 'pointer' : 'default' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>
    </aside>
  );
}
