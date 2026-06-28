import { db } from "@/db/index";
import { categories } from "./schema";

const DEFAULT_CATEGORIES = [
  { name: "Food & Drinks", color: "#F59E0B", icon: "UtensilsCrossed" },
  { name: "Transport", color: "#3B82F6", icon: "Car" },
  { name: "Shopping", color: "#8B5CF6", icon: "ShoppingBag" },
  { name: "Bills & Utilities", color: "#EF4444", icon: "Zap" },
  { name: "Health", color: "#10B981", icon: "Heart" },
  { name: "Entertainment", color: "#EC4899", icon: "Tv" },
];

async function main() {
  const inserted = await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES)
    .returning();

  const all = await db.select().from(categories);
  console.log("All categories:", all);
}

main();
