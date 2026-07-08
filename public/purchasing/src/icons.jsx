// === Icon set (inline SVG, stroke-based, 14×14 default) ===

const Icon = ({ children, size = 14, stroke = 1.5, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...rest}
  >
    {children}
  </svg>
);

const I = {
  Dashboard: (p) => <Icon {...p}><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></Icon>,
  Inbox:     (p) => <Icon {...p}><path d="M2 9v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9"/><path d="M2 9l1.5-5.5A1 1 0 0 1 4.5 3h7a1 1 0 0 1 1 .8L14 9"/><path d="M2 9h3l1 2h4l1-2h3"/></Icon>,
  Tag:       (p) => <Icon {...p}><path d="M2 8.5V3a1 1 0 0 1 1-1h5.5L14 7.5l-6 6L2 8.5z"/><circle cx="5" cy="5" r="1"/></Icon>,
  Layers:    (p) => <Icon {...p}><path d="M8 2L2 5l6 3 6-3-6-3z"/><path d="M2 8l6 3 6-3"/><path d="M2 11l6 3 6-3"/></Icon>,
  Cube:      (p) => <Icon {...p}><path d="M8 1.5L14 4.5v7L8 14.5L2 11.5v-7L8 1.5z"/><path d="M2 4.5L8 7.5L14 4.5"/><line x1="8" y1="7.5" x2="8" y2="14.5"/></Icon>,
  List:      (p) => <Icon {...p}><line x1="3" y1="4" x2="13" y2="4"/><line x1="3" y1="8" x2="13" y2="8"/><line x1="3" y1="12" x2="13" y2="12"/></Icon>,
  Report:    (p) => <Icon {...p}><rect x="3" y="2" width="10" height="12" rx="1"/><line x1="5.5" y1="6" x2="10.5" y2="6"/><line x1="5.5" y1="9" x2="10.5" y2="9"/><line x1="5.5" y1="12" x2="8" y2="12"/></Icon>,
  Settings:  (p) => <Icon {...p}><circle cx="8" cy="8" r="2"/><path d="M8 1.5v2M8 12.5v2M14.5 8h-2M3.5 8h-2M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4M12.6 12.6l-1.4-1.4M4.8 4.8L3.4 3.4"/></Icon>,
  Search:    (p) => <Icon {...p}><circle cx="7" cy="7" r="4"/><line x1="10" y1="10" x2="13.5" y2="13.5"/></Icon>,
  Bell:      (p) => <Icon {...p}><path d="M3.5 11h9l-1-2V6a3.5 3.5 0 0 0-7 0v3l-1 2z"/><path d="M6 12.5a2 2 0 0 0 4 0"/></Icon>,
  Chevron:   (p) => <Icon {...p}><polyline points="6 4 10 8 6 12"/></Icon>,
  Caret:     (p) => <Icon {...p}><polyline points="4 6 8 10 12 6"/></Icon>,
  Close:     (p) => <Icon {...p}><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></Icon>,
  Plus:      (p) => <Icon {...p}><line x1="8" y1="3" x2="8" y2="13"/><line x1="3" y1="8" x2="13" y2="8"/></Icon>,
  Check:     (p) => <Icon {...p}><polyline points="3 8 7 12 13 4"/></Icon>,
  X:         (p) => <Icon {...p}><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></Icon>,
  Arrow:     (p) => <Icon {...p}><line x1="3" y1="8" x2="13" y2="8"/><polyline points="9 4 13 8 9 12"/></Icon>,
  ArrowDown: (p) => <Icon {...p}><line x1="8" y1="3" x2="8" y2="13"/><polyline points="4 9 8 13 12 9"/></Icon>,
  Doc:       (p) => <Icon {...p}><path d="M4 2h5l3 3v9H4z"/><polyline points="9 2 9 5 12 5"/></Icon>,
  Alert:     (p) => <Icon {...p}><path d="M8 1.5L14.5 13H1.5z"/><line x1="8" y1="6" x2="8" y2="9.5"/><circle cx="8" cy="11.5" r="0.5" fill="currentColor"/></Icon>,
  Info:      (p) => <Icon {...p}><circle cx="8" cy="8" r="6.5"/><line x1="8" y1="7" x2="8" y2="11"/><circle cx="8" cy="5" r="0.5" fill="currentColor"/></Icon>,
  ExtLink:   (p) => <Icon {...p}><polyline points="10 3 13 3 13 6"/><line x1="7" y1="9" x2="13" y2="3"/><path d="M11 9v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h3"/></Icon>,
  User:      (p) => <Icon {...p}><circle cx="8" cy="6" r="2.5"/><path d="M3 13.5C3.5 11 5.5 9.5 8 9.5s4.5 1.5 5 4"/></Icon>,
  Building:  (p) => <Icon {...p}><rect x="3" y="3" width="10" height="11"/><line x1="3" y1="6" x2="13" y2="6"/><line x1="6" y1="9" x2="6" y2="11"/><line x1="10" y1="9" x2="10" y2="11"/></Icon>,
  Filter:    (p) => <Icon {...p}><path d="M2 3h12l-4.5 6V13l-3-1.5V9z"/></Icon>,
  Truck:     (p) => <Icon {...p}><rect x="1" y="5" width="8" height="6"/><path d="M9 7h4l2 2v2h-6"/><circle cx="4" cy="12" r="1"/><circle cx="11.5" cy="12" r="1"/></Icon>,
  Calendar:  (p) => <Icon {...p}><rect x="2" y="3" width="12" height="11" rx="1"/><line x1="2" y1="6" x2="14" y2="6"/><line x1="5" y1="2" x2="5" y2="4"/><line x1="11" y1="2" x2="11" y2="4"/></Icon>,
  History:   (p) => <Icon {...p}><polyline points="2 3 2 7 6 7"/><path d="M2 7a6 6 0 1 1 1.5 4"/><polyline points="8 5 8 8 10.5 9.5"/></Icon>,
  More:      (p) => <Icon {...p}><circle cx="3" cy="8" r="1" fill="currentColor"/><circle cx="8" cy="8" r="1" fill="currentColor"/><circle cx="13" cy="8" r="1" fill="currentColor"/></Icon>,
  Dot:       (p) => <Icon {...p}><circle cx="8" cy="8" r="3" fill="currentColor"/></Icon>,
  Sparkle:   (p) => <Icon {...p}><path d="M8 2.5l1.2 3.3L12.5 7l-3.3 1.2L8 11.5 6.8 8.2 3.5 7l3.3-1.2z"/><path d="M12.5 11l.5 1.4L14.5 13l-1.5.6-.5 1.4-.5-1.4L10.5 13l1.5-.6z"/></Icon>,
  Send:      (p) => <Icon {...p}><line x1="8" y1="13" x2="8" y2="3"/><polyline points="4 7 8 3 12 7"/></Icon>,
  Flag:      (p) => <Icon {...p}><line x1="3" y1="14" x2="3" y2="2"/><path d="M3 2.5h9l-2 3 2 3H3"/></Icon>,
};

window.I = I;
