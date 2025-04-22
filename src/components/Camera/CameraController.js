import { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { toast } from "react-toastify";
import * as THREE from "three";

// Komponent CameraController
const CameraController = ({
  targetAddress,
  sceneData,
  setSelected,
  controlsRef,
  cameraRef,
  setCenterAtElementAddress,
}) => {
  // Pobieranie kamery z kontekstu Three.js
  const { camera } = useThree();
  // Referencja do docelowego elementu
  const targetRef = useRef();

  // Efekt uruchamiany po zmianie sceneData lub targetAddress
  useEffect(() => {
    if (sceneData && targetAddress) {
      let elements = [];
      // Przechodzenie przez dzieci sceny i zbieranie elementów typu "Group"
      sceneData.children.forEach((child) => {
        if (child.type === "Group" && child.children.length > 0) {
          elements = child.children;
        }
      });

      // Znajdowanie docelowego elementu na podstawie adresu
      const targetElement = elements.find((child) => {
        if (child.userData.address) {
          return child.userData.address.includes(targetAddress);
        } else {
          return false;
        }
      });

      if (targetElement) {
        // Ustawienie referencji do docelowego elementu
        targetRef.current = targetElement;

        // Obliczenie nowej pozycji kamery w oparciu o cel
        const offsetDistance = 7; // Odległość kamery od celu
        const targetPosition = new THREE.Vector3(
          targetElement.position.x,
          targetElement.position.y + 0.01, // Lekka korekta w osi Y
          targetElement.position.z
        );

        // Ustawienie celu kontrolera
        if (controlsRef.current) {
          controlsRef.current.target.copy(targetPosition); // Ustawienie celu kontrolera
        }

        // Kamera powinna być umieszczona w odpowiedniej odległości od celu
        const cameraPosition = new THREE.Vector3(
          targetElement.position.x,
          targetElement.position.y, // Utrzymujemy Y
          targetElement.position.z + offsetDistance // Oddalamy kamerę
        );

        // Ustawienie pozycji kamery w kontrolerze
        if (cameraRef.current) {
          cameraRef.current.position.copy(cameraPosition); // Ustawiamy pozycję kamery
          cameraRef.current.lookAt(targetPosition); // Ustawienie kamery, aby patrzyła na cel
        }

        // Wyłączenie kontrolera, aby nie nadpisał ustawienia kamery
        if (controlsRef.current) {
          controlsRef.current.enabled = false;
        }

        // Wymuszenie aktualizacji kamery
        if (cameraRef.current) {
          cameraRef.current.updateProjectionMatrix();
        }

        // Włączenie kontrolera po ustawieniu kamery
        if (controlsRef.current) {
          controlsRef.current.enabled = true;
          controlsRef.current.update(); // Zaktualizowanie kontrolera
        }

        // Ustawienie wybranego elementu (opcjonalne)
        setSelected([targetElement]);
        setCenterAtElementAddress("");
      } else {
        // Wyświetlanie powiadomienia, jeśli nie znaleziono elementu
        toast(`Nie znaleziono elementu z adresem ${targetAddress}`, {
          type: "error",
          autoClose: 1000,
        });
      }
    }
    // eslint-disable-next-line
  }, [sceneData, targetAddress, camera]);

  // Funkcja uruchamiana w każdej klatce renderowania
  useFrame(() => {
    if (targetRef.current) {
      // Pobieranie pozycji docelowego elementu
      const targetPosition = targetRef.current.position;
      // Ustawianie kamery, aby patrzyła na docelowy element
      camera.lookAt(targetPosition);
      const offset = 5; // Przesunięcie kamery o 5 jednostek
      // Ustawianie pozycji kamery
      camera.position.set(
        targetPosition.x,
        targetPosition.y + offset,
        targetPosition.z
      );
    }
  });

  return null; // Komponent nie renderuje żadnych elementów DOM
};

export default CameraController;
