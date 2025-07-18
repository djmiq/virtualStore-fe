import React, { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

export const Object = (props) => {
  const { allObjects, duplicate } = props;
  const objectRef = useRef();
  const [color, setColor] = useState(props.color);
  const [isBlack, setIsBlack] = useState(false);
  const [selectedSide, setSelectedSide] = useState("front");
  const { camera } = useThree();
  let fontSize;

  // Funkcja do sprawdzania jasności koloru
  const getTextColor = (backgroundColor) => {
    // Konwertuj kolor na RGB
    let r, g, b;
    
    if (typeof backgroundColor === 'string') {
      // Obsługa nazw kolorów
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = backgroundColor;
      const colorData = ctx.fillStyle;
      
      // Konwertuj hex na RGB
      if (colorData.startsWith('#')) {
        const hex = colorData.substring(1);
        r = parseInt(hex.substr(0, 2), 16);
        g = parseInt(hex.substr(2, 2), 16);
        b = parseInt(hex.substr(4, 2), 16);
      } else {
        // Dla nazw kolorów, użyj prostych reguł
        const colorMap = {
          'black': [0, 0, 0],
          'white': [255, 255, 255],
          'red': [255, 0, 0],
          'green': [0, 128, 0],
          'blue': [0, 0, 255],
          'yellow': [255, 255, 0],
          'cyan': [0, 255, 255],
          'magenta': [255, 0, 255],
          'gray': [128, 128, 128],
          'grey': [128, 128, 128],
          'orange': [255, 165, 0],
          'purple': [128, 0, 128],
          'brown': [165, 42, 42],
          'pink': [255, 192, 203],
          'lime': [0, 255, 0],
          'navy': [0, 0, 128],
          'teal': [0, 128, 128],
          'olive': [128, 128, 0],
          'maroon': [128, 0, 0],
          'silver': [192, 192, 192],
          'gold': [255, 215, 0]
        };
        
        const rgb = colorMap[backgroundColor.toLowerCase()];
        if (rgb) {
          [r, g, b] = rgb;
        } else {
          // Domyślnie traktuj jako jasny kolor
          return 'black';
        }
      }
    } else {
      // Jeśli to nie string, użyj domyślnego koloru
      return 'black';
    }
    
    // Oblicz jasność używając wzoru YIQ
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    // Jeśli jasność > 128, kolor jest jasny, więc użyj czarnego tekstu
    // W przeciwnym razie użyj białego tekstu
    return brightness > 128 ? 'black' : 'white';
  };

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

  if (props.address && props.address.length === 8) {
    fontSize = 0.23;
  } else if (props.address && props.address.length === 9) {
    fontSize = 0.22;
  } else if (props.address && props.address.length === 11) {
    fontSize = 0.18;
  } else {
    fontSize = 0.12;
  }

  const getRotationZ = (rotation) => {
    return (rotation * Math.PI) / 180;
  };

  // Sprawdź czy mamy geometrię - albo z allObjects albo bezpośrednio przekazaną
  const hasGeometry = allObjects[props.shape]?.parameters || props.geometry?.parameters;

  if (!hasGeometry) {
    // console.log("No parameters for shape: ", props);
  }

  if (hasGeometry) {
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
      <>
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
          rotation={[0, getRotationZ(props.rotation), 0]}
          ref={objectRef}
          selected={objectRef.current}
          needsUpdate={true}
        >
          <primitive object={props.geometry ? props.geometry : allObjects[props.shape]} attach={"geometry"} />
          <meshMatcapMaterial color={color} />
          
          {/* Tekst na wybranej ścianie */}
          <Text
            position={positions[selectedSide]}
            rotation={rotations[selectedSide]}
            fontSize={0.12}
            color={getTextColor(color)}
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
                color={getTextColor(color)}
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
                color={getTextColor(color)}
                anchorX="center"
                anchorY="middle"
                maxWidth={maxWidths.back}
              >
                {displayText}
              </Text>
            </>
          )}
        </mesh>
      </>
    );
  } else {
    return null;
  }
};
