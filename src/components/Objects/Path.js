import React, { useEffect, useRef, Suspense } from "react";
import * as THREE from "three";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import axios from "axios";
import { API_URL2 } from "../../env";
import { useParams } from "react-router-dom";
import { Text } from "@react-three/drei";

// function CurrentPossition({ position }) {
//   const gltf = useLoader(GLTFLoader, "models/arrow/scene.gltf");
//   const sphereRef = useRef();
//   useEffect(() => {
//     if (sphereRef.current) {
//       const matrix = new THREE.Matrix4();
//       matrix.setPosition(new THREE.Vector3(position[0], 1.0, position[1]));

//       sphereRef.current.setMatrixAt(0, matrix);
//       sphereRef.current.setColorAt(0, new THREE.Color(1, 0, 0));
//       sphereRef.current.instanceMatrix.needsUpdate = true;
//     }
//   }, [sphereRef.current]);

//   // return (
//   //   <instancedMesh ref={sphereRef} args={[null, null, 1]}>
//   //     <sphereBufferGeometry args={[0.25, 16, 16]} />
//   //     <meshBasicMaterial />
//   //   </instancedMesh>
//   // );

//   // Obliczamy różnice współrzędnych
//   // const deltaY = point2.y - point1.y;
//   // const deltaX = point2.x - point1.x;

//   const deltaY = 4.46 - 6.65;
//   const deltaX = 16.61 - 13.85;

//   // Obliczamy kąt w radianach
//   const angleInRadians = Math.atan2(deltaY, deltaX) + Math.PI / 2 - 0.2;

//   return (
//     <group
//       scale={[0.25, 0.25, 0.25]}
//       position={[position[0], 1.1, position[1]]}
//       rotation={[0, angleInRadians, 0]}
//     >
//       <Suspense fallback={null}>
//         <primitive object={gltf.scene} />
//       </Suspense>
//     </group>
//   );
// }

export function InterpolatedPath(pointA, pointB, step) {
  const interpolatePoints = [];
  for (let t = 0; t <= 1; t += step) {
    const x = (1 - t) * pointA[0] + t * pointB[0];
    const y = (1 - t) * pointA[1] + t * pointB[1];
    interpolatePoints.push([x, y]);
  }
  return interpolatePoints;
}

export function Distance(pointA, pointB) {
  const x = pointA[0] - pointB[0];
  const y = pointA[1] - pointB[1];
  return Math.sqrt(x * x + y * y);
}

const StartCircle = ({ position, radius, text, color }) => {
  const groupRef = useRef();

  return (
    <group ref={groupRef} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Zielone kółko */}
      <mesh>
        <circleGeometry args={[radius, 32]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Napis w środku kółka */}
      <Text
        position={[0, 0, 0.1]} // Umieszczenie napisu powyżej płaszczyzny kółka
        fontSize={radius / 1.2} // Rozmiar napisu
        color={"white"} // Kolor napisu
        anchorX="center" // Wyrównanie tekstu do środka
        anchorY="middle" // Wyrównanie tekstu do środka
        rotation={[0, 0, (90 * -Math.PI) / 2]}
      >
        {text}
      </Text>
    </group>
  );
};

export function Path(props) {
  const { startStopLocation } = props;
  // const pathPoints = [
  //   [...ocadoStartLocation, false],
  //   ...ocadoStartEndOverrides,
  //   [-90.7, 99.85, false],
  //   [...ocadoEndLocation, false],
  // ];

  const pathPoints = [
    [-77.56, 100.42, true],
    [-81.81, 92.87, false],
    [-84.1, 100.1, false],
    [-88.43, 92.87, false],
    [-90.7, 100.55, false],
  ];

  const sphereRef = useRef();
  useEffect(() => {
    if (sphereRef.current) {
      const matrix = new THREE.Matrix4();

      sphereRef.current.count = 0;

      pathPoints.forEach((point, index) => {
        if (index < pathPoints.length - 1) {
          const pointA = pathPoints[index];
          const pointB = pathPoints[index + 1];

          const distance = Distance(pointA, pointB);
          const step = 1 / distance;

          const isGreen = point[2]; // Sprawdzenie trzeciego parametru

          const interpolatedPoints = InterpolatedPath(pointA, pointB, step / 2);

          interpolatedPoints.forEach(([x, y]) => {
            matrix.setPosition(new THREE.Vector3(x, 0.5, y));

            sphereRef.current.setMatrixAt(sphereRef.current.count, matrix);

            // Ustawienie koloru zielonego, jeżeli trzeci parametr jest ustawiony na true
            const color = isGreen
              ? new THREE.Color(0.184313725, 0.4862745, 0.1921568)
              : new THREE.Color(0.0549, 0, 0.68235294);

            sphereRef.current.setColorAt(sphereRef.current.count, color);
            sphereRef.current.count++;
          });
        }
      });

      sphereRef.current.instanceMatrix.needsUpdate = true;
      sphereRef.current.instanceColor.needsUpdate = true;
    }
  }, [pathPoints, sphereRef.current]);

  return (
    <>
      <instancedMesh ref={sphereRef} args={[null, null, 1000]}>
        <sphereBufferGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial />
      </instancedMesh>
      {/* <CurrentPossition position={[-84.58, 100.1]} /> */}
      <StartCircle
        position={[pathPoints[0][0], 0.6, pathPoints[0][1]]}
        radius={0.5}
        text="A"
        color={0x1abc9c}
      />

      <StartCircle
        position={[
          pathPoints[pathPoints.length - 1][0],
          0.6,
          pathPoints[pathPoints.length - 1][1],
        ]}
        radius={0.5}
        text="Z"
        // red color: 0xe74c3c
        color={0xe74c3c}
      />
    </>
  );
}
