import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Svg } from "@react-three/drei";
import { useParams } from "react-router-dom";

export function Label(props) {
  const { camera } = useThree();
  const labelRef = useRef();
  const { zoneId } = useParams();

  const { section, x, y } = props;

  // Aktualizuj rotację etykiety tak, aby zawsze była skierowana do kamery
  useFrame(() => {
    if (labelRef.current) {
      labelRef.current.lookAt(camera.position);
    }
  });
  const iconUrl = section.badgeLink;
  let splitedUrl = [];
  if (iconUrl) {
    splitedUrl = iconUrl.split("/");
  }

  const isImage = (stringToCheck) => stringToCheck.endsWith(".svg");

  if (iconUrl) {
    if (zoneId === "0" && isImage(splitedUrl[splitedUrl.length - 1])) {
      return (
        <Svg
          ref={labelRef}
          position={[x + 0.5, 2, y + 0.5]}
          // scale to camera zoom
          name={section.section}
          scale={0.01}
          src={"img/labels/" + splitedUrl[splitedUrl.length - 1]}
          rotateZ={Math.PI / 2}
        />
      );
    }
  }
}
