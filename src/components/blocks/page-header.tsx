import React from "react";
import { SidebarTrigger } from "../ui/sidebar";

export default function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col md:flex-row gap-4 md:items-center md:justify-between ">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">
          <SidebarTrigger className="md:hidden mr-2 inline-block" />
          {title}
        </h1>
        {description && <p className="text-muted-foreground mt-1 text-xs">{description}</p>}
      </div>
      {children}
    </div>
  );
}
