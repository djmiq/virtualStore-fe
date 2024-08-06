import React, { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useParams } from "react-router-dom";

const handleCanvasClick = (
  event,
  camera,
  scene,
  mouse,
  raycaster,
  activeSCItemIndex,
  setScLocationsMode,
  setScLocations,
  zoneId
) => {
  const { clientX, clientY } = event;

  // Convert mouse coordinates to normalized device coordinates (NDC)
  mouse.x = (clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(clientY / window.innerHeight) * 2 + 1;

  // Set raycaster
  raycaster.setFromCamera(mouse, camera);

  // Check for intersections
  const intersects = raycaster.intersectObjects(scene.children, true);

  if (intersects.length > 0) {
    setScLocations((prev) => {
      const newLocations = [...prev];
      newLocations[activeSCItemIndex] = {
        ...newLocations[activeSCItemIndex],
        x: intersects[0].point.x.toFixed(2),
        y: intersects[0].point.z.toFixed(2),
        zone: Number(zoneId),
      };
      return newLocations;
    });
    setScLocationsMode(false);
  }
};

const Rectangle = ({ x, y, displayName, fontSize }) => {
  const textLength = displayName.length;
  const width = textLength * fontSize * 0.6;
  const height = fontSize * 1.5;

  return (
    <mesh position={[x, 2, y]} rotation={[Math.PI / 2, Math.PI, 0]}>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width - 0.1, height - 0.1]} />
        <meshBasicMaterial color="white" />
      </mesh>

      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="red" />
        <lineSegments>
          <edgesGeometry
            attach="geometry"
            args={[new THREE.PlaneGeometry(width, height)]}
          />
          <lineBasicMaterial attach="material" color="red" />
        </lineSegments>
      </mesh>

      <Text
        color="red"
        fontSize={fontSize}
        anchorX="center"
        anchorY="middle"
        position={[0, 0, 0.02]}
        rotation={[0, 0, 0]}
      >
        {displayName}
      </Text>
    </mesh>
  );
};

export const SCLocations = (props) => {
  const {
    locations,
    scLocationsMode,
    activeSCItemIndex,
    setScLocationsMode,
    setScLocations,
  } = props;
  const fontSize = 1;
  const { camera, scene } = useThree();
  const mouse = useRef(new THREE.Vector2());
  const raycaster = useRef(new THREE.Raycaster());
  const { zoneId } = useParams();

  useEffect(() => {
    if (scLocationsMode) {
      const canvas = document.querySelector("canvas");
      if (!canvas) {
        return;
      }
      const handleClick = (event) =>
        handleCanvasClick(
          event,
          camera,
          scene,
          mouse.current,
          raycaster.current,
          activeSCItemIndex,
          setScLocationsMode,
          setScLocations,
          zoneId
        );
      canvas.addEventListener("click", handleClick);
      return () => {
        canvas.removeEventListener("click", handleClick);
      };
    }
  }, [scLocationsMode, camera, scene]);

  return (
    <>
      {locations.map((location) => {
        if (Number(location.zone) === Number(zoneId)) {
          return (
            <Rectangle
              key={location.uid}
              x={location.x}
              y={location.y}
              displayName={location.displayName}
              fontSize={fontSize}
            />
          );
        }
      })}
    </>
  );
};

export default SCLocations;
