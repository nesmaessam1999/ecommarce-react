import type { HTMLAttributes } from "react";

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  width?: "default" | "wide" | "narrow";
};

const widthClasses = {
  default: "max-w-7xl",
  wide: "max-w-[90rem]",
  narrow: "max-w-5xl",
};

export function Container({
  children,
  className = "",
  width = "default",
  ...props
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${widthClasses[width]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
