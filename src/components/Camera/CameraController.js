import { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { toast } from "react-toastify";

// Komponent CameraController
const CameraController = ({ targetAddress, sceneData, setSelected }) => {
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
      const targetElement = elements.find(
        (child) => child.userData.address === targetAddress
      );

      if (targetElement) {
        // Ustawianie referencji do docelowego elementu
        targetRef.current = targetElement;
        // Ustawianie kamery, aby patrzyła na docelowy element
        camera.lookAt(targetElement.position);
        // Ustawianie wybranego elementu
        setSelected([targetElement]);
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
