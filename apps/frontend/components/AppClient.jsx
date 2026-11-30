"use client";
import useRevealOnScroll from "../hooks/useRevealOnScroll";

// Global presentation effects; API calls stay with the forms that need them.
export default function AppClient() {
  useRevealOnScroll();

  return null;
}
