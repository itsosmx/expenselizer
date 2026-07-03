"use client";

import React from "react";
import { trackCTAClick } from "@/lib/analytics";

interface ICTATrackerProps {
  action: string;
  label?: string;
  location?: string;
  children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>;
}

export function CTATracker({ action, label, location, children }: ICTATrackerProps) {
  const child = React.Children.only(children);
  const originalOnClick = child.props.onClick;
  return (
    <span
      className="contents"
      onClick={(e) => {
        trackCTAClick(action, label, location);
        if (originalOnClick) {
          originalOnClick(e);
        }
      }}>
      {child}
    </span>
  );
}
