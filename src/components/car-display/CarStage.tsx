"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { CarLoader } from "./CarLoader";
import type { CarSceneProps } from "./CarScene";

const CarScene = dynamic(() => import("./CarScene"), { ssr: false, loading: () => <CarLoader /> });

class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? <CarLoader failed /> : this.props.children;
  }
}

const has3D = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

/** Loads the 3D scene in the browser only. */
export function CarStage(props: CarSceneProps) {
  const [state, setState] = useState<"waiting" | "ready" | "unsupported">("waiting");
  useEffect(() => setState(has3D() ? "ready" : "unsupported"), []);
  if (state !== "ready") return <CarLoader failed={state === "unsupported"} />;
  return <Fallback><CarScene {...props} /></Fallback>;
}
