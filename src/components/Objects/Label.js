import React from "react";
import { Svg } from "@react-three/drei";

export function Label() {
  return (
    <Svg
      position={[2, 4, 0]}
      scale={0.01}
      src="http://localhost:3000/img/icon-fruit.svg"
      rotateZ={Math.PI / 2}
    />
  );
}
