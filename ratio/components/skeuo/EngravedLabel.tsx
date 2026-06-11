import type { CSSProperties, ElementType, ReactNode } from "react";
import { engraved } from "@/lib/skeuo";

/**
 * Uppercase silkscreen/engraved text cut into the metal faceplate.
 * Used for section titles and field labels (Share Tech Mono).
 */
export function EngravedLabel({
  children,
  as: Tag = "span",
  size = 11,
  style,
  className,
  ...rest
}: {
  children: ReactNode;
  as?: ElementType;
  size?: number;
  style?: CSSProperties;
  className?: string;
} & Record<string, unknown>) {
  return (
    <Tag className={className} style={{ ...engraved, fontSize: size, ...style }} {...rest}>
      {children}
    </Tag>
  );
}
