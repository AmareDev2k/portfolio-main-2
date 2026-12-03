import { motion, useTransform, type MotionValue } from "framer-motion";
import useReducedMotionPreference from "./useReducedMotionPreference";

interface ParallaxPortraitProps {
  src: string;
  alt: string;
  className?: string;
  progress: MotionValue<number>;
}

export default function ParallaxPortrait({ src, alt, className, progress }: ParallaxPortraitProps) {
  const reduce = useReducedMotionPreference();
  const y = useTransform(progress, [0, 1], ["0%", "14%"]);
  return (
    <div className={className}>
      <motion.img src={src} alt={alt} width={1254} height={1254} fetchPriority="high"
        style={{ y: reduce ? 0 : y }} />
    </div>
  );
}
