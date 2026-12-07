import horizontalLockup from "@/assets/brand/lockup-horizontal.svg";
import stackedLockup from "@/assets/brand/lockup-stacked.svg";
import logomark from "@/assets/brand/logomark.svg";
import wordmark from "@/assets/brand/wordmark.svg";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type LogoProps = {
  alt?: string;
  className?: string;
};

export function LogoMark({ alt = site.name, className }: LogoProps) {
  return (
    <img
      src={logomark}
      alt={alt}
      width={1366}
      height={2048}
      className={cn("h-6 w-auto shrink-0", className)}
    />
  );
}

export function Wordmark({ alt = site.name, className }: LogoProps) {
  return (
    <img
      src={wordmark}
      alt={alt}
      width={2104}
      height={386}
      className={cn("h-4 w-auto shrink-0", className)}
    />
  );
}

export function LogoLockup({ alt = site.name, className }: LogoProps) {
  return (
    <img
      src={horizontalLockup}
      alt={alt}
      width={1980}
      height={512}
      className={cn("h-6 w-auto shrink-0", className)}
    />
  );
}

export function LogoStacked({ alt = site.name, className }: LogoProps) {
  return (
    <img
      src={stackedLockup}
      alt={alt}
      width={1439}
      height={976}
      className={cn("h-auto w-64 object-contain", className)}
    />
  );
}
