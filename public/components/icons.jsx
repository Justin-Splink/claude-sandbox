// Lucide-style icon set (only what we use)
const Icon = ({ children, size = 16, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

const I = {
  Dashboard: (p) => <Icon {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></Icon>,
  Vendor:    (p) => <Icon {...p}><path d="M3 9h18l-2 11H5L3 9z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></Icon>,
  Items:     (p) => <Icon {...p}><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/></Icon>,
  Buyers:    (p) => <Icon {...p}><circle cx="9" cy="8" r="3.2"/><path d="M3 21c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="6.5" r="2.5"/><path d="M15 16.5c0-2.5 2-4.5 4.5-4.5"/></Icon>,
  Reports:   (p) => <Icon {...p}><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></Icon>,
  Settings:  (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.16-1.5l2-1.5-2-3.4-2.4.9a7 7 0 0 0-2.6-1.5L13.5 3h-3l-.34 2A7 7 0 0 0 7.56 6.5l-2.4-.9-2 3.4 2 1.5A7 7 0 0 0 5 12a7 7 0 0 0 .16 1.5l-2 1.5 2 3.4 2.4-.9a7 7 0 0 0 2.6 1.5l.34 2h3l.34-2a7 7 0 0 0 2.6-1.5l2.4.9 2-3.4-2-1.5c.1-.5.16-1 .16-1.5z"/></Icon>,
  Users:     (p) => <Icon {...p}><circle cx="9" cy="8" r="3.5"/><path d="M3 21c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="6.5" r="2.5"/><path d="M15 16.5c0-2.5 2-4.5 4.5-4.5"/></Icon>,
  Account:   (p) => <Icon {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></Icon>,
  Menu:      (p) => <Icon {...p}><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></Icon>,
  Back:      (p) => <Icon {...p}><line x1="20" y1="12" x2="4" y2="12"/><polyline points="10 18 4 12 10 6"/></Icon>,
  ArrowRight:(p) => <Icon {...p}><line x1="4" y1="12" x2="20" y2="12"/><polyline points="14 6 20 12 14 18"/></Icon>,
  ChevronDown:(p)=> <Icon {...p}><polyline points="6 9 12 15 18 9"/></Icon>,
  ChevronRight:(p)=><Icon {...p}><polyline points="9 6 15 12 9 18"/></Icon>,
  Search:    (p) => <Icon {...p}><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="17" y2="17"/></Icon>,
  Filter:    (p) => <Icon {...p}><polygon points="3 4 21 4 14 13 14 20 10 20 10 13 3 4"/></Icon>,
  Plus:      (p) => <Icon {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Icon>,
  Check:     (p) => <Icon {...p}><polyline points="20 6 9 17 4 12"/></Icon>,
  CheckCircle:(p)=> <Icon {...p}><circle cx="12" cy="12" r="9"/><polyline points="8 12 11 15 16 9"/></Icon>,
  X:         (p) => <Icon {...p}><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></Icon>,
  XCircle:   (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></Icon>,
  Warn:      (p) => <Icon {...p}><path d="M12 3l10 18H2L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17.5" r="0.6" fill="currentColor" stroke="none"/></Icon>,
  Bulb:      (p) => <Icon {...p}><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.4 1 1 1 1.7V18h6v-1.6c0-.7.4-1.3 1-1.7A7 7 0 0 0 12 2z"/></Icon>,
  Bell:      (p) => <Icon {...p}><path d="M6 8a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></Icon>,
  Doc:       (p) => <Icon {...p}><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="14 3 14 9 20 9"/></Icon>,
  Pencil:    (p) => <Icon {...p}><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M13 6l5 5"/></Icon>,
  Upload:    (p) => <Icon {...p}><path d="M12 3v12"/><polyline points="7 8 12 3 17 8"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></Icon>,
  Download:  (p) => <Icon {...p}><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></Icon>,
  More:      (p) => <Icon {...p}><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/></Icon>,
  Clock:     (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></Icon>,
  Building:  (p) => <Icon {...p}><rect x="4" y="3" width="16" height="18" rx="1.5"/><line x1="9" y1="8" x2="9" y2="8.5"/><line x1="15" y1="8" x2="15" y2="8.5"/><line x1="9" y1="12" x2="9" y2="12.5"/><line x1="15" y1="12" x2="15" y2="12.5"/><line x1="10" y1="21" x2="10" y2="16"/><line x1="14" y1="21" x2="14" y2="16"/></Icon>,
  Tag:       (p) => <Icon {...p}><path d="M20 13l-7 7-9-9V4h7l9 9z"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/></Icon>,
  Send:      (p) => <Icon {...p}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></Icon>,
  Truck:     (p) => <Icon {...p}><rect x="2" y="6" width="12" height="10" rx="1"/><path d="M14 9h4l3 3v4h-7V9z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></Icon>,
  Image:     (p) => <Icon {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><polyline points="21 15 16 10 5 21"/></Icon>,
  External:  (p) => <Icon {...p}><path d="M14 4h6v6"/><line x1="10" y1="14" x2="20" y2="4"/><path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/></Icon>,
  Trash:     (p) => <Icon {...p}><polyline points="4 7 20 7"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/><path d="M9 7V4h6v3"/></Icon>,
  Comment:   (p) => <Icon {...p}><path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z"/></Icon>,
  Star:      (p) => <Icon {...p}><polygon points="12 2 14.9 8.5 22 9.3 16.6 14.1 18.2 21 12 17.5 5.8 21 7.4 14.1 2 9.3 9.1 8.5 12 2"/></Icon>,
  Dot:       (p) => <Icon {...p}><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></Icon>,
  Refresh:   (p) => <Icon {...p}><polyline points="20 4 20 10 14 10"/><path d="M20 10A8 8 0 1 0 18 18"/></Icon>,
  Mail:      (p) => <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></Icon>
};

window.I = I;
