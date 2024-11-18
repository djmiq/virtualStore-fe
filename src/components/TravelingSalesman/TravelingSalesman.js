import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import axios from "axios";
import { API_URL2 } from "../../env";
import { useParams } from "react-router-dom";
import { Text } from "@react-three/drei";
import { useThree } from "@react-three/fiber";

export function InterpolatedPath(pointA, pointB, step) {
  const interpolatePoints = [];
  for (let t = 0; t <= 1; t += step) {
    const x = (1 - t) * pointA.x + t * pointB.x;
    const y = (1 - t) * pointA.y + t * pointB.y;
    interpolatePoints.push([x, y]);
  }
  return interpolatePoints;
}

export function Distance(pointA, pointB) {
  const x = pointA.x - pointB.x;
  const y = pointA.y - pointB.y;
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
        color={"black"} // Kolor napisu
        anchorX="center" // Wyrównanie tekstu do środka
        anchorY="middle" // Wyrównanie tekstu do środka
        rotation={[0, 0, (90 * -Math.PI) / 2]}
      >
        {text}
      </Text>
    </group>
  );
};

export function TravelingSalesman(props) {
  const {
    shopId,
    salesmanMarketplaceId,
    salesmanPathId,
    additionalParam,
    zoneId,
  } = useParams();

  const camera = useThree((state) => state.camera);
  const [pathPoints, setPathPoints] = useState([]);
  const sphereRef = useRef();
  const { findElementByShapeUid, ocadoPickingPoints } = props;

  useEffect(() => {
    if (ocadoPickingPoints.length > 0) {
      let pathPointsCopy = [];
      ocadoPickingPoints.forEach((item) => {
        const returnElement = findElementByShapeUid(item.shapeUid);
        pathPointsCopy.push({
          x: returnElement.props.position[0],
          y: returnElement.props.position[2],
          color: "red",
          isPickupPoint: true,
          text: item.display1,
        });
      });

      setPathPoints(pathPointsCopy);
    }
  }, [ocadoPickingPoints]);

  useEffect(() => {
    if (sphereRef.current && pathPoints.length > 0) {
      const matrix = new THREE.Matrix4();
      sphereRef.current.count = 0;

      pathPoints.forEach((point, index) => {
        if (index < pathPoints.length - 1) {
          const pointA = pathPoints[index];
          const pointB = pathPoints[index + 1];

          const distance = Distance(pointA, pointB);
          const step = 0.25 / distance;

          const interpolatedPoints = InterpolatedPath(pointA, pointB, step);

          interpolatedPoints.forEach(([x, y]) => {
            matrix.setPosition(new THREE.Vector3(x, 0.8, y));
            sphereRef.current.setMatrixAt(sphereRef.current.count, matrix);
            // Set color using hex
            const color = new THREE.Color(0xff0000); // Example hex value (gray)
            sphereRef.current.setColorAt(sphereRef.current.count, color);
            sphereRef.current.count++;
          });
        }
      });

      if (
        sphereRef.current &&
        sphereRef.current.instanceMatrix &&
        sphereRef.current.instanceColor
      ) {
        sphereRef.current.instanceMatrix.needsUpdate = true;
        sphereRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [pathPoints, sphereRef.current]);

  // Wczytywanie punktów
  useEffect(() => {
    if (ocadoPickingPoints && ocadoPickingPoints.length === 0) {
      axios
        .get(
          `${API_URL2}/Salesman/get-path-for-view/${shopId}/${zoneId}/${salesmanMarketplaceId}/${salesmanPathId}`
        )
        .then((response) => {
          const tempPoints = response.data.checkpoints;
          const reversedPoints = tempPoints.map((point) => {
            point.x = (point.x / 100) * -1;
            point.y = point.y / 100;
            return point;
          });
          setPathPoints(reversedPoints);
        });
    }
  }, [shopId, salesmanMarketplaceId, salesmanPathId]);

  // Przejdź przez elementy szukając adresów
  let pointCounter = 0;

  return (
    <>
      <instancedMesh ref={sphereRef} args={[null, null, 2000]}>
        <sphereBufferGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial />
      </instancedMesh>
      {pathPoints && pathPoints.length > 0 && (
        <>
          {pathPoints.map((point, index) => {
            // point.isPickupPoint = true;
            if (point.isPickupPoint) {
              pointCounter++;
              return (
                <StartCircle
                  key={index}
                  position={[point.x, 0.84, point.y]}
                  radius={0.5}
                  text={point.text || pointCounter}
                  color={point.color}
                />
              );
            }
          })}
        </>
      )}
    </>
  );
}
