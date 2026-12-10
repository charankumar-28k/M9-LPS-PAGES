import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const EVENT_PRESETS = [
  { id: 'wedding',   label: 'Wedding',   fullName: 'Wedding Memories' },
  { id: 'puberty',   label: 'Puberty',   fullName: 'Puberty Memories' },
  { id: 'maternity', label: 'Maternity', fullName: 'Maternity Memories' },
  { id: 'newborn',   label: 'Newborn',   fullName: 'Newborn Memories' },
  { id: 'family',    label: 'Family',    fullName: 'Family Memories' },
  { id: 'celebration', label: 'Celebration', fullName: 'Celebration Memories' },
  { id: 'academic',  label: 'Academic',  fullName: 'Academic Memories' },
  { id: 'corporate', label: 'Corporate', fullName: 'Corporate Memories' },
  { id: 'festival',  label: 'Festival',  fullName: 'Festival Memories' },
];

const SERVICES_CONFIG = [
  { id: 'traditional-photo',  name: 'Traditional Photography',          icon: 'photo_camera',       description: 'Classic, posed coverage of every ceremony, ritual, and family group.' },
  { id: 'traditional-video',  name: 'Traditional Videography',          icon: 'videocam',            description: 'Complete chronological video recording of your event from start to finish.' },
  { id: 'candid-photo',       name: 'Candid Photography',               icon: 'auto_awesome',        description: 'Unscripted, emotional storytelling capturing genuine expressions and details.' },
  { id: 'candid-video',       name: 'Candid Videography',               icon: 'movie_filter',        description: 'Artistic documentary-style video focused on natural moments and atmosphere.' },
  { id: 'cinematic-film',     name: 'Cinematic Wedding Film',           icon: 'theaters',            description: 'Richly colour-graded, narrative-driven film crafted like a timeless short feature.' },
  { id: 'led-board',          name: 'LED Board Services',               icon: 'tv',                  description: 'High-clarity venue LED display screens for live ceremony viewing and reels.' },
  { id: 'drone-shots',        name: 'Drone / Helicopter Shots',         icon: 'flight',              description: 'Sweeping aerial perspectives of your venue, processions, and outdoor gatherings.' },
  { id: 'pre-wedding',        name: 'Pre-Wedding Photography',          icon: 'favorite',            description: 'Styled romantic couple session at scenic locations ahead of the main day.' },
  { id: 'live-streaming',     name: 'Live Event Streaming',             icon: 'cast',                description: 'Private, reliable multi-camera broadcast for loved ones joining remotely.' },
  { id: 'album-design',       name: 'Album Design & Printing',          icon: 'menu_book',           description: 'Bespoke layflat heirloom albums curated and printed on archival paper.' },
  { id: 'photo-frames',       name: 'Photo Frame Collections',          icon: 'filter_frames',       description: 'Museum-grade framed prints ready to display in your home.' },
  { id: 'highlight-videos',   name: 'Event Highlight Videos',           icon: 'play_circle',         description: 'Crisp, shareable highlight reels set to curated music.' },
  { id: 'couple-portrait',    name: 'Couple Portrait Photography',      icon: 'portrait',            description: 'Editorial portrait sessions celebrating connection, attire, and light.' },
  { id: 'instant-prints',     name: 'Instant Photography / On-Spot Prints', icon: 'print',          description: 'Immediate on-venue photo prints for guests to take home as keepsakes.' },
  { id: 'maternity-portrait', name: 'Maternity Photography',            icon: 'pregnant_woman',      description: 'Soft, flattering portrait sessions tailored for expectant mothers.' },
  { id: 'newborn-portrait',   name: 'Newborn Photography',              icon: 'child_care',          description: 'Gentle, unhurried studio or home sessions designed around baby comfort.' },
  { id: 'family-portrait',    name: 'Family Portrait Photography',      icon: 'groups',              description: 'Guided multi-generational portraits balancing classic posing and warmth.' },
  { id: 'corporate-photo',    name: 'Event Photography',                icon: 'business_center',     description: 'Polished coverage of keynotes, panels, networking, and brand moments.' },
  { id: 'corporate-video',    name: 'Event Videography',                icon: 'video_camera_front',  description: 'Crisp multi-angle audio and video capture for talks and summits.' },
];

const EVENT_RECOMMENDED = {
  wedding:     ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'cinematic-film', 'drone-shots', 'led-board'],
  puberty:     ['traditional-photo', 'traditional-video', 'candid-photo', 'album-design', 'highlight-videos', 'led-board'],
  maternity:   ['maternity-portrait', 'couple-portrait', 'candid-photo', 'photo-frames', 'album-design'],
  newborn:     ['newborn-portrait', 'traditional-photo', 'album-design', 'photo-frames'],
  family:      ['family-portrait', 'candid-photo', 'traditional-photo', 'album-design', 'photo-frames'],
  celebration: ['candid-photo', 'traditional-photo', 'highlight-videos', 'instant-prints', 'led-board'],
  academic:    ['traditional-photo', 'candid-photo', 'photo-frames', 'highlight-videos'],
  corporate:   ['corporate-photo', 'corporate-video', 'live-streaming', 'led-board', 'highlight-videos'],
  festival:    ['traditional-photo', 'candid-photo', 'traditional-video', 'drone-shots', 'highlight-videos'],
};

const C = {
  gold: '#B88846', goldHover: '#A47638', goldTint: '#F9F3E8',
  champagne: '#F3E6D3', cream: '#FBF8F3', white: '#FFFFFF',
  sand: '#E8DAC7', chestnut: '#6B4B2E', espresso: '#3F2512',
  charcoal: '#1E1712',
};

export default function Services() {
  const navigate = useNavigate();
  const [activeEvent, setActiveEvent] = useState('wedding');
  const [selected, setSelected] = useState([]);

  const recIds = EVENT_RECOMMENDED[activeEvent] || [];
  const ordered = [
    ...recIds.map(id => ({ item: SERVICES_CONFIG.find(s => s.id === id), recommended: true })).filter(e => e.item),
    ...SERVICES_CONFIG.filter(s => !recIds.includes(s.id)).map(s => ({ item: s, recommended: false })),
  ];

  const toggle = (id) => setSelected(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const activePreset = EVENT_PRESETS.find(p => p.id === activeEvent);

  return (
    <div style={{ background: C.cream, minHeight: '100vh', fontFamily: 'Poppins, sans-serif' }}>

      {/* Event filter + count bar */}
      <div style={{
        background: C.white, borderBottom: `1px solid ${C.sand}`,
        padding: '16px 32px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            width: 36, height: 36, borderRadius: '50%', background: C.champagne,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            color: C.espresso, flexShrink: 0,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>auto_awesome</span>
          </span>
          <div>
            <p style={{ fontSize: 14, color: C.charcoal }}>
              Recommendations tailored for <strong>{activePreset?.fullName}</strong>
            </p>
            <p style={{ fontSize: 12, color: C.chestnut }}>Select multiple photography & videography services below.</p>
          </div>
        </div>
        {/* Event filter pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {EVENT_PRESETS.map(p => (
            <button key={p.id} onClick={() => setActiveEvent(p.id)} style={{
              padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 500,
              cursor: 'pointer', transition: 'all 180ms',
              background: activeEvent === p.id ? C.gold : C.cream,
              color: activeEvent === p.id ? C.charcoal : C.chestnut,
              border: `1px solid ${activeEvent === p.id ? C.gold : C.sand}`,
            }}>
              {p.label}
            </button>
          ))}
        </div>
        <span style={{
          padding: '4px 14px', borderRadius: 999,
          background: C.champagne, color: C.espresso, fontSize: 12, fontWeight: 500,
        }}>
          {selected.length} selected
        </span>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px 120px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: 22, fontWeight: 600, color: C.charcoal,
          }}>Photography & Videography Services</h2>
        </div>

        {/* Services grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 16,
        }}>
          {ordered.map(({ item: srv, recommended }) => {
            const isSelected = selected.includes(srv.id);
            return (
              <div
                key={srv.id}
                onClick={() => toggle(srv.id)}
                style={{
                  borderRadius: 12, padding: 16, cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10,
                  background: isSelected ? C.goldTint : C.white,
                  border: isSelected ? `2px solid ${C.gold}` : `1px solid ${C.sand}`,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                  transition: 'all 180ms ease',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      width: 40, height: 40, borderRadius: '50%',
                      background: C.champagne, color: C.espresso,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{srv.icon}</span>
                    </span>
                    <span style={{
                      width: 24, height: 24, borderRadius: '50%',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      background: isSelected ? C.gold : C.white,
                      border: isSelected ? `2px solid ${C.gold}` : `1.5px solid ${C.sand}`,
                    }}>
                      {isSelected && <span className="material-symbols-outlined" style={{ fontSize: 14, color: C.charcoal }}>check</span>}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 600, color: C.charcoal }}>{srv.name}</h3>
                  <p style={{ fontSize: 12, color: C.chestnut, lineHeight: 1.5 }}>{srv.description}</p>
                </div>
                {recommended && (
                  <span style={{
                    alignSelf: 'flex-start', padding: '2px 10px', borderRadius: 999,
                    background: C.champagne, color: C.espresso, fontSize: 11, fontWeight: 500,
                  }}>Recommended</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed bottom nav */}
      <div style={{
        position: 'fixed', bottom: 0, left: 220, right: 0,
        background: C.white, borderTop: `1px solid ${C.sand}`,
        padding: '16px 32px', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between',
        zIndex: 40,
      }}>
        <button onClick={() => navigate('/event-booking-experience')} style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '10px 24px', borderRadius: 8,
          background: C.white, color: C.espresso,
          border: `1px solid ${C.sand}`, fontSize: 14, fontWeight: 500,
          cursor: 'pointer', transition: 'all 180ms',
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = C.gold}
          onMouseLeave={e => e.currentTarget.style.borderColor = C.sand}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
          Back
        </button>

        <button
          disabled={selected.length === 0}
          onClick={() => navigate('/features')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 32px', borderRadius: 8, fontSize: 14, fontWeight: 600,
            cursor: selected.length === 0 ? 'not-allowed' : 'pointer',
            background: selected.length === 0 ? C.sand : C.gold,
            color: C.charcoal, border: 'none',
            boxShadow: selected.length > 0 ? '0 2px 8px rgba(184,136,70,0.35)' : 'none',
            transition: 'all 180ms',
          }}
        >
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
