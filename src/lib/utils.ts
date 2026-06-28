import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as Icons from "lucide-react";

export function cn(...inputs: string[]) {
  return twMerge(clsx(inputs));
}

export async function parseErrorMessage(
  res: Response,
  fallback: string,
): Promise<string> {
  try {
    const body = await res.json();
    return body?.error || fallback;
  } catch {
    return fallback;
  }
}

export const ICON_MAP = {
  UtensilsCrossed: Icons.UtensilsCrossed,
  Car: Icons.Car,
  ShoppingBag: Icons.ShoppingBag,
  Zap: Icons.Zap,
  Heart: Icons.Heart,
  Tv: Icons.Tv,
  Coffee: Icons.Coffee,
  Plane: Icons.Plane,
  Home: Icons.Home,
  Gamepad2: Icons.Gamepad2,
  BookOpen: Icons.BookOpen,
  Dumbbell: Icons.Dumbbell,
  Music: Icons.Music,
  Camera: Icons.Camera,
  Gift: Icons.Gift,
  Globe: Icons.Globe,
  Briefcase: Icons.Briefcase,
  Baby: Icons.Baby,
  PawPrint: Icons.PawPrint,
  Wrench: Icons.Wrench,
  Milk: Icons.Milk,
  Fish: Icons.Fish,
  Cherry: Icons.Cherry,
  Sprout: Icons.Sprout,
  UsersRound: Icons.UsersRound,
  Gem: Icons.Gem,
  // UsersRound: Icons.UsersRound,
  // UsersRound: Icons.UsersRound,
  // UsersRound: Icons.UsersRound,
  // UsersRound: Icons.UsersRound,
};
