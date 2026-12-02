import { motion, useTransform, type MotionValue } from "framer-motion";
import useReducedMotionPreference from "./useReducedMotionPreference";

interface ScrollZoomFrameProps {
  src: string;
  alt: string;
  className?: string;
  progress: MotionValue<number>;
}

export default function ScrollZoomFrame({ src, alt, className, progress }: ScrollZoomFrameProps) {
  const reduce = useReducedMotionPreference();
  const scale = useTransform(progress, [0, .8, 1], [1, 1.28, 1.34]);
  const y = useTransform(progress, [0, 1], ["0%", "1.5%"]);
  return (
    <div className={className}>
      <motion.img src={src} alt={alt} width={1254} height={1254} fetchPriority="high"
        style={{ scale: reduce ? 1 : scale, y: reduce ? 0 : y }} />
    </div>
  );
}
