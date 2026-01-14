import React from "react";
import "./loader.css";

export default function Loader() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-background">
      <div className="loader"></div>
    </div>
  );
}
