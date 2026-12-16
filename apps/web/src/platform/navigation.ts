import type { LucideIcon } from "lucide-react";
import {
  Building2,
  Database,
  Info,
  Landmark,
  LayoutDashboard,
  MapPinned,
  MessageCircle,
  BarChart3,
  FileText,
  Users,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const PLATFORM_NAV: NavItem[] = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/map", label: "Accessibility Map", icon: MapPinned },
  { to: "/assist", label: "Assistive Communication", icon: MessageCircle },
  { to: "/facilities", label: "Explore Facilities", icon: Building2 },
  { to: "/community", label: "Community Contributions", icon: Users },
  { to: "/institutions", label: "Institutional Dashboard", icon: Landmark },
  { to: "/intelligence", label: "Government Intelligence", icon: BarChart3 },
  { to: "/data", label: "Open Accessibility Data", icon: Database },
  { to: "/reports", label: "Accessibility Reports", icon: FileText },
  { to: "/about", label: "About Accessphere", icon: Info },
];

export const ROLE_LABELS = {
  public: "Public explorer",
  organisation: "Institution",
  admin: "Administrator",
  government: "Government / policy",
} as const;
