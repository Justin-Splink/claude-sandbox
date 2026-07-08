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
  Cube:      (p) => <Icon {...p}><path d="M8 1.5L14 4.5v7L8 14.5L2 11.5v-7L8 1.5z"/><path d="M2 4.5L8 7.5L14 4.5"/><line x1="8" y1="7.5" x2="8" y2="14.5"/></Icon>,
  Tag:       (p) => <Icon {...p}><path d="M2 8.5V3a1 1 0 0 1 1-1h5.5L14 7.5l-6 6L2 8.5z"/><circle cx="5" cy="5" r="1"/></Icon>,
  Dollar:    (p) => <Icon {...p}><line x1="8" y1="2" x2="8" y2="14"/><path d="M11 4.5C11 4.5 10 3 8 3S5 4.5 5 5.5 6 7.5 8 8s3 1 3 2.5S10 13 8 13s-3-1.5-3-1.5"/></Icon>,
  Megaphone: (p) => <Icon {...p}><path d="M12 3v10l-4-2H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4l4-2z"/><path d="M12 7.5h1.5a1 1 0 0 1 0 2H12"/><path d="M5.5 11v2.5"/><path d="M7.5 11v2.5"/></Icon>,
  Clipboard: (p) => <Icon {...p}><rect x="3" y="3" width="10" height="11" rx="1"/><path d="M6 2h4v2H6z"/><line x1="5.5" y1="7" x2="10.5" y2="7"/><line x1="5.5" y1="9.5" x2="10.5" y2="9.5"/><line x1="5.5" y1="12" x2="8" y2="12"/></Icon>,
  Upload:    (p) => <Icon {...p}><path d="M2 11v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2"/><line x1="8" y1="10" x2="8" y2="3"/><polyline points="5 5.5 8 2.5 11 5.5"/></Icon>,
  Search:    (p) => <Icon {...p}><circle cx="7" cy="7" r="4"/><line x1="10" y1="10" x2="13.5" y2="13.5"/></Icon>,
  Bell:      (p) => <Icon {...p}><path d="M3.5 11h9l-1-2V6a3.5 3.5 0 0 0-7 0v3l-1 2z"/><path d="M6 12.5a2 2 0 0 0 4 0"/></Icon>,
  Chevron:   (p) => <Icon {...p}><polyline points="6 4 10 8 6 12"/></Icon>,
  Close:     (p) => <Icon {...p}><line x1="4" y1="4" x2="12" y2="12"/><line x1="12" y1="4" x2="4" y2="12"/></Icon>,
  Plus:      (p) => <Icon {...p}><line x1="8" y1="3" x2="8" y2="13"/><line x1="3" y1="8" x2="13" y2="8"/></Icon>,
  Check:     (p) => <Icon {...p}><polyline points="3 8 7 12 13 4"/></Icon>,
  Arrow:     (p) => <Icon {...p}><line x1="3" y1="8" x2="13" y2="8"/><polyline points="9 4 13 8 9 12"/></Icon>,
  ArrowUp:   (p) => <Icon {...p}><line x1="8" y1="13" x2="8" y2="3"/><polyline points="4 7 8 3 12 7"/></Icon>,
  ArrowDown: (p) => <Icon {...p}><line x1="8" y1="3" x2="8" y2="13"/><polyline points="4 9 8 13 12 9"/></Icon>,
  Doc:       (p) => <Icon {...p}><path d="M4 2h5l3 3v9H4z"/><polyline points="9 2 9 5 12 5"/></Icon>,
  Alert:     (p) => <Icon {...p}><path d="M8 1.5L14.5 13H1.5z"/><line x1="8" y1="6" x2="8" y2="9.5"/><circle cx="8" cy="11.5" r="0.5" fill="currentColor"/></Icon>,
  Filter:    (p) => <Icon {...p}><path d="M2 3h12l-4.5 6V13l-3-1.5V9z"/></Icon>,
  Truck:     (p) => <Icon {...p}><rect x="1" y="5" width="8" height="6"/><path d="M9 7h4l2 2v2h-6"/><circle cx="4" cy="12" r="1"/><circle cx="11.5" cy="12" r="1"/></Icon>,
  Calendar:  (p) => <Icon {...p}><rect x="2" y="3" width="12" height="11" rx="1"/><line x1="2" y1="6" x2="14" y2="6"/><line x1="5" y1="2" x2="5" y2="4"/><line x1="11" y1="2" x2="11" y2="4"/></Icon>,
  Settings:  (p) => <Icon {...p}><circle cx="8" cy="8" r="2"/><path d="M8 1.5v2M8 12.5v2M14.5 8h-2M3.5 8h-2M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4M12.6 12.6l-1.4-1.4M4.8 4.8L3.4 3.4"/></Icon>,
  Building:  (p) => <Icon {...p}><rect x="3" y="3" width="10" height="11"/><line x1="3" y1="6" x2="13" y2="6"/><line x1="6" y1="9" x2="6" y2="11"/><line x1="10" y1="9" x2="10" y2="11"/></Icon>,
  Chart:     (p) => <Icon {...p}><path d="M3 3v10h10"/><path d="M5 10l3-3 2 2 4-4"/></Icon>,
  Link:      (p) => <Icon {...p}><path d="M7 9l2-2"/><path d="M9.5 5.5l1-1a2.1 2.1 0 0 1 3 3l-1 1"/><path d="M6.5 10.5l-1 1a2.1 2.1 0 0 1-3-3l1-1"/></Icon>,
  Clock:     (p) => <Icon {...p}><circle cx="8" cy="8" r="6"/><polyline points="8 4.5 8 8 10.5 9.5"/></Icon>,
  Flag:      (p) => <Icon {...p}><line x1="3" y1="14" x2="3" y2="2"/><path d="M3 2.5h9l-2 3 2 3H3"/></Icon>,
  User:      (p) => <Icon {...p}><circle cx="8" cy="6" r="2.5"/><path d="M3 13.5C3.5 11 5.5 9.5 8 9.5s4.5 1.5 5 4"/></Icon>,
  More:      (p) => <Icon {...p}><circle cx="3" cy="8" r="1" fill="currentColor"/><circle cx="8" cy="8" r="1" fill="currentColor"/><circle cx="13" cy="8" r="1" fill="currentColor"/></Icon>,
};

window.I = I;
