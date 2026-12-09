export type TransitionProps = {
  p: number; // 0 بداية النافذة، 0.5 الحد بين المشهدين، 1 نهايتها
  side: "in" | "out";
  children: React.ReactNode;
  tint?: string;
};
