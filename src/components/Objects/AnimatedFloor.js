import React, { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

export const AnimatedFloor = (props) => {
  const { allObjects, duplicate, floorIndex, totalFloors } = props;
  const objectRef = useRef();
  const [color, setColor] = useState(props.color);
  const [isBlack, setIsBlack] = useState(false);
  const [selectedSide, setSelectedSide] = useState("front");
  const { camera } = useThree();
  let fontSize;

  // Stan animacji
  const [animationState, setAnimationState] = useState({
    scale: [1, 0, 1],
    position: [props.position?.[0] || 0, (props.position?.[1] || 0) - ((props.geometry?.parameters?.height || 1) / 2), props.position?.[2] || 0],
    opacity: 0,
    rotation: [0, ((props.rotation || 0) * Math.PI) / 180 + Math.PI * 2, 0],
    isAnimating: true
  });

  const getRotationZ = (rotation) => {
    return (rotation * Math.PI) / 180;
  };

  // Animacja wzrostu piętra
  useEffect(() => {
    const startTime = Date.now();
    const animationDuration = 1000; // 1 sekunda
    const delay = (floorIndex || 0) * 300; // Opóźnienie dla każdego kolejnego piętra

    const animate = () => {
      const elapsed = Date.now() - startTime - delay;
      
      if (elapsed < 0) {
        // Czekamy na opóźnienie
        requestAnimationFrame(animate);
        return;
      }

      if (elapsed >= animationDuration) {
        // Animacja zakończona
        setAnimationState(prev => ({
          ...prev,
          scale: [1, 1, 1],
          position: props.position || [0, 0, 0],
          opacity: 1,
          rotation: [0, (props.rotation || 0) * Math.PI / 180, 0],
          isAnimating: false
        }));
        return;
      }

      // Animacja w toku
      const progress = elapsed / animationDuration;
      const easeOut = 1 - Math.pow(1 - progress, 3); // Easing function

      setAnimationState(prev => ({
        ...prev,
        scale: [1, easeOut, 1],
        position: [
          props.position?.[0] || 0,
          (props.position?.[1] || 0) - ((props.geometry?.parameters?.height || 1) / 2) + (easeOut * (props.geometry?.parameters?.height || 1) / 2),
          props.position?.[2] || 0
        ],
        opacity: easeOut,
        rotation: [0, ((props.rotation || 0) * Math.PI) / 180 + (Math.PI * 2 * (1 - easeOut)), 0]
      }));

      requestAnimationFrame(animate);
    };

    animate();
  }, [props.position, props.rotation, props.geometry, floorIndex]);

  useEffect(() => {
    if (duplicate) {
      const interval = setInterval(() => {
        setIsBlack((prev) => !prev);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [duplicate]);

  useFrame(() => {
    if (duplicate) {
      setColor(isBlack ? "black" : props.color);
    } else {
      setColor(props.color);
    }

    // Aktualizuj wybraną ścianę na podstawie pozycji kamery
    if (objectRef.current && camera) {
      // Wykrywanie najwyższego elementu w kolumnie (dla tej samej pozycji X/Z)
      let isTop = true;
      if (props.canvasObjects && Array.isArray(props.canvasObjects) && props.position) {
        const myX = props.position[0];
        const myZ = props.position[2];
        const myY = props.position[1];
        // Tolerancja na drobne różnice pozycji
        const EPS = 0.001;
        for (const obj of props.canvasObjects) {
          if (!obj || !obj.props || !obj.props.position) continue;
          const [x, y, z] = obj.props.position;
          if (Math.abs(x - myX) < EPS && Math.abs(z - myZ) < EPS && y > myY + EPS) {
            isTop = false;
            break;
          }
        }
      }

      const objectWorldPosition = objectRef.current.getWorldPosition(new THREE.Vector3());
      const cameraPosition = camera.position.clone();
      const toCamera = cameraPosition.sub(objectWorldPosition);
      const localToCamera = objectRef.current.worldToLocal(objectWorldPosition.clone().add(toCamera));
      const absX = Math.abs(localToCamera.x);
      const absY = Math.abs(localToCamera.y);
      const absZ = Math.abs(localToCamera.z);
      
      // Wybierz ścianę na podstawie pozycji kamery względem obiektu
      let side = "front";
      // Jeśli patrzymy z góry (Y dominuje)
      if (absY > absX && absY > absZ && isTop) {
        side = "top";
      } else if (absX > absZ) {
        side = localToCamera.x > 0 ? "right" : "left";
      } else {
        side = localToCamera.z > 0 ? "front" : "back";
      }

      // Jeśli nie jesteśmy najwyższym elementem, nie wyświetlaj tekstu na górze
      if (!isTop && side === "top") {
        // Wymuś wyświetlanie na froncie, jeśli nie jesteśmy najwyżej
        side = "front";
      }

      setSelectedSide(side);
    }
  });

  // Sprawdź czy wszystkie wymagane props istnieją PO wszystkich hooks
  if (!props.position || !Array.isArray(props.position) || props.position.length < 3 || !props.geometry || !props.geometry.parameters || props.rotation === undefined) {
    console.warn("AnimatedFloor: Missing or invalid required props", props);
    return null;
  }

  if (props.address && props.address.length === 8) {
    fontSize = 0.23;
  } else if (props.address && props.address.length === 9) {
    fontSize = 0.22;
  } else if (props.address && props.address.length === 11) {
    fontSize = 0.18;
  } else {
    fontSize = 0.12;
  }

  // Sprawdź czy mamy geometrię - albo z allObjects albo bezpośrednio przekazaną
  const hasGeometry = allObjects[props.shape]?.parameters || props.geometry?.parameters;

  if (!hasGeometry) {
    return null;
  }

  // Parametry bryły - użyj geometrii z props.geometry jeśli istnieje, w przeciwnym razie z allObjects
  const geometryParams = props.geometry?.parameters || allObjects[props.shape].parameters;
  const width = geometryParams.width;
  const height = geometryParams.height;
  const depth = geometryParams.depth;

  // Tekst do wyświetlenia
  const displayText = props.address && props.address.length > 0 ? props.address : "ELEMENT";

  // Pozycje i rotacje tekstu na 4 ścianach + górze
  const offset = 0.04; // 4cm od ściany
  const positions = {
    front:  [0, 0,  depth / 2 + offset],
    back:   [0, 0, -depth / 2 - offset],
    right:  [width / 2 + offset, 0, 0],
    left:   [-width / 2 - offset, 0, 0],
    top:    [0, height / 2 + offset, 0],
  };
  const rotations = {
    front:  [0, 0, 0],
    back:   [0, Math.PI, 0],
    right:  [0, Math.PI / 2, 0],
    left:   [0, -Math.PI / 2, 0],
    top:    [-Math.PI / 2, 0, 0],
  };
  const maxWidths = {
    front: width - 0.04,
    back: width - 0.04,
    right: depth - 0.04,
    left: depth - 0.04,
    top: width - 0.04,
  };

  return (
    <mesh
      {...props}
      uuid={props.uniqueId}
      userData={{
        objectId: props.uniqueId,
        shapeId: props.shapeId,
        address: props.address,
        department: props.department,
        color: props.color,
        attributes: props.attributes,
        addressOnly: props.addressOnly,
      }}
      rotation={animationState.rotation}
      ref={objectRef}
      selected={objectRef.current}
      needsUpdate={true}
      scale={animationState.scale}
      position={animationState.position}
    >
      <primitive object={props.geometry ? props.geometry : allObjects[props.shape]} attach={"geometry"} />
      <meshMatcapMaterial color={color} transparent opacity={animationState.opacity} />
      
      {/* Tekst na wybranej ścianie */}
      <Text
        position={positions[selectedSide]}
        rotation={rotations[selectedSide]}
        fontSize={0.12}
        color="black"
        anchorX="center"
        anchorY="middle"
        maxWidth={maxWidths[selectedSide]}
      >
        {displayText}
      </Text>
      
      {/* Dodatkowe teksty na frontowej i tylnej ścianie dla lepszej widoczności */}
      {props.showAllSides && (
        <>
          <Text
            position={positions.front}
            rotation={rotations.front}
            fontSize={0.12}
            color="black"
            anchorX="center"
            anchorY="middle"
            maxWidth={maxWidths.front}
          >
            {displayText}
          </Text>
          <Text
            position={positions.back}
            rotation={rotations.back}
            fontSize={0.12}
            color="black"
            anchorX="center"
            anchorY="middle"
            maxWidth={maxWidths.back}
          >
            {displayText}
          </Text>
        </>
      )}
    </mesh>
  );
}; 