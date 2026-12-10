import type { LucideIcon } from "lucide-react";
import {
  Bell,
  BookOpen,
  BrickWall,
  Building2,
  Calculator,
  Car,
  Coffee,
  Cookie,
  Dumbbell,
  Globe2,
  Home,
  Hotel,
  Inbox,
  MapPin,
  Pill,
  Scale,
  Scissors,
  Search,
  ShoppingBag,
  Smile,
  Stethoscope,
  Target,
  UtensilsCrossed,
  Wine,
} from "lucide-react";

/** Shared Lucide map for niches / Discover presets / tags (no emoji). */
export const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  restaurant: UtensilsCrossed,
  cafe: Coffee,
  hotel: Hotel,
  bar: Wine,
  salon: Scissors,
  dental: Smile,
  clinic: Stethoscope,
  gym: Dumbbell,
  auto: Car,
  bakery: Cookie,
  pharmacy: Pill,
  realestate: Home,
  construction: BrickWall,
  legal: Scale,
  accounting: Calculator,
  education: BookOpen,
  retail: ShoppingBag,
  hospitality: Bell,
  general: Building2,
  custom: Search,
};

export const DISCOVER_PRESET_ICONS = INDUSTRY_ICONS;

const TAG_ICONS: Record<string, LucideIcon> = {
  ...INDUSTRY_ICONS,
  places: MapPin,
  "google-places": MapPin,
  "has-site": Globe2,
  "no-site": Inbox,
};

export function industryIconKey(
  industry: string | null | undefined,
): string {
  if (!industry?.trim()) return "general";
  return industry.trim().toLowerCase();
}

export function IndustryIcon({
  id,
  className,
}: {
  id: string | null | undefined;
  className?: string;
}) {
  const key = industryIconKey(id);
  const Icon = INDUSTRY_ICONS[key] ?? Building2;
  return <Icon className={className} strokeWidth={2.1} aria-hidden />;
}

export function DiscoverPresetIcon({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  return <IndustryIcon id={id} className={className} />;
}

export function SiteStatusIcon({
  hasWebsite,
  className,
}: {
  hasWebsite: boolean;
  className?: string;
}) {
  const Icon = hasWebsite ? Globe2 : Inbox;
  return <Icon className={className} strokeWidth={2.1} aria-hidden />;
}

export function TagIcon({
  tag,
  className,
}: {
  tag: string;
  className?: string;
}) {
  const key = tag.trim().toLowerCase();
  const Icon = key.startsWith("opp-")
    ? Target
    : (TAG_ICONS[key] ?? Building2);
  return <Icon className={className} strokeWidth={2.1} aria-hidden />;
}
