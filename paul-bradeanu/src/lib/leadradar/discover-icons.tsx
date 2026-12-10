import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  BrickWall,
  Calculator,
  Car,
  Coffee,
  Cookie,
  Dumbbell,
  Home,
  Hotel,
  Pill,
  Scale,
  Scissors,
  Search,
  ShoppingBag,
  Smile,
  Stethoscope,
  UtensilsCrossed,
  Wine,
} from "lucide-react";

/** Lucide icons for Discover search presets (not emoji). */
export const DISCOVER_PRESET_ICONS: Record<string, LucideIcon> = {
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
  custom: Search,
};

export function DiscoverPresetIcon({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  const Icon = DISCOVER_PRESET_ICONS[id] ?? Search;
  return <Icon className={className} strokeWidth={2.1} aria-hidden />;
}
