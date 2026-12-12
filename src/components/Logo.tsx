import { VizifyMark } from "@/components/VizifyMark";

export default function Logo({
  onDark = false,
  size = "md",
}: {
  onDark?: boolean;
  size?: "sm" | "md" | "lg";
} = {}) {
  return <VizifyMark size={size} className={onDark ? "text-white" : "text-black"} />;
}
