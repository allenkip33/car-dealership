"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { CarLoader } from "./CarLoader";
import type { CarSceneProps } from "./CarScene";

const CarScene = dynamic(() => import("./CarScene"), { ssr: false });

class Fallback extends Component<{ instead: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? this.props.instead : this.props.children;
  }
}

const has3D = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

/** Loads the 3D scene in the browser only, with a drawn car until it is ready. */
export function CarStage(props: CarSceneProps) {
  const [state, setState] = useState<"waiting" | "ready" | "unsupported">("waiting");
  useEffect(() => setState(has3D() ? "ready" : "unsupported"), []);
  const still = (failed: boolean) => <CarLoader body={props.body} color={props.paint} failed={failed} />;
  if (state === "unsupported") return still(true);
  return (
    <div className="relative size-full">
      <div className="absolute inset-0">{still(false)}</div>
      {state === "ready" && (
        <div className="absolute inset-0">
          <Fallback instead={still(true)}>
            <CarScene {...props} />
          </Fallback>
        </div>
      )}
    </div>
  );
}
