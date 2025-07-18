import React, { useEffect, useState } from "react";
import "./ExportModal.scss";
import { AiOutlineClose } from "react-icons/ai";
import * as THREE from "three";

export const ExportModal = ({ isOpen, onClose, scene, camera, gl }) => {
  const [exportFormat, setExportFormat] = useState("JPG");
  const [maxTextureSize, setMaxTextureSize] = useState(4096); // Zmniejszona domyślna wartość
  const [width, setWidth] = useState(4096); // Zmniejszona domyślna wartość
  const [height, setHeight] = useState(4096); // Zmniejszona domyślna wartość
  const [ratio, setRatio] = useState(1); // Początkowy stosunek szerokości do wysokości
  const [loading, setLoading] = useState(false); // Stan do kontroli ładowania

  // Funkcja do aktualizacji width/height na podstawie canvasu
  const updateDimensionsFromCanvas = () => {
    const canvas = document.querySelector("canvas");
    if (canvas) {
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const newRatio = canvasWidth / canvasHeight;
      setRatio(newRatio);
    }
  };

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl");
    // Odczyt maksymalnej rozdzielczości wspieranej przez GPU
    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    setMaxTextureSize(maxTextureSize); // Ustawiamy maksymalny rozmiar tekstury
    updateDimensionsFromCanvas(); // Ustawienie początkowych proporcji width/height na podstawie canvasu
  }, []);

  useEffect(() => {
    if (ratio > 1) {
      // Szerokość większa niż wysokość
      setWidth(maxTextureSize);
      setHeight(Math.round(maxTextureSize / ratio));
    } else {
      // Wysokość większa lub równa szerokości
      setWidth(Math.round(maxTextureSize * ratio));
      setHeight(maxTextureSize);
    }
  }, [ratio, maxTextureSize]);

  // Funkcja do ukrywania obiektu o danym UUID bez jego usuwania
  const hideObjectByUUID = (scene, uuid) => {
    const object = scene.getObjectByProperty("uuid", uuid);
    if (object) {
      object.visible = false;
    }
  };

  // Funkcja do przywrócenia widoczności obiektu o danym UUID
  const showObjectByUUID = (scene, uuid) => {
    const object = scene.getObjectByProperty("uuid", uuid);
    if (object) {
      object.visible = true;
    }
  };

  // Funkcja do ukrywania wszystkich ścian
  const hideWalls = (scene) => {
    scene.traverse((child) => {
      if (child.type === "Mesh" && child.material) {
        // Sprawdź czy to ściana na podstawie materiału i geometrii
        if (child.material.map && child.material.map.source && 
            child.material.map.source.data && 
            child.material.map.source.data.src && 
            child.material.map.source.data.src.includes("wall.jpg")) {
          child.visible = false;
        }
        // Alternatywnie sprawdź czy obiekt ma właściwości charakterystyczne dla ścian
        else if (child.geometry && child.geometry.parameters && 
                 child.geometry.parameters.depth && 
                 child.geometry.parameters.height === 2) {
          child.visible = false;
        }
      }
    });
  };

  // Funkcja do przywrócenia widoczności wszystkich ścian
  const showWalls = (scene) => {
    scene.traverse((child) => {
      if (child.type === "Mesh" && child.material) {
        // Sprawdź czy to ściana na podstawie materiału i geometrii
        if (child.material.map && child.material.map.source && 
            child.material.map.source.data && 
            child.material.map.source.data.src && 
            child.material.map.source.data.src.includes("wall.jpg")) {
          child.visible = true;
        }
        // Alternatywnie sprawdź czy obiekt ma właściwości charakterystyczne dla ścian
        else if (child.geometry && child.geometry.parameters && 
                 child.geometry.parameters.depth && 
                 child.geometry.parameters.height === 2) {
          child.visible = true;
        }
      }
    });
  };

  // Funkcja do ustawienia wszystkich elementów jako białe z czarną czcionką
  const setExportColors = (scene) => {
    const originalMaterials = new Map();
    const originalTextColors = new Map();

    scene.traverse((child) => {
      if (child.type === "Mesh") {
        // Zapisz oryginalny materiał
        originalMaterials.set(child.uuid, child.material);

        // Zamień na MeshBasicMaterial ciemnoszary, pełna nieprzezroczystość, bez wireframe
        child.material = new THREE.MeshBasicMaterial({
          color: 0xFFFFFF,
          opacity: 1,
          transparent: false,
          wireframe: false,
        });
      }
      // KAŻDY obiekt typu Text na scenie
      if (child.type === "Text" && child.material && child.material.color) {
        originalTextColors.set(child.uuid, child.material.color.clone());
        child.material.color.setHex(0x000000); // Czarny
      }
    });

    return { originalMaterials, originalTextColors };
  };

  // Funkcja do przywrócenia oryginalnych kolorów
  const restoreOriginalColors = (scene, originalMaterials, originalTextColors) => {
    scene.traverse((child) => {
      if (child.type === "Mesh" && originalMaterials.has(child.uuid)) {
        child.material = originalMaterials.get(child.uuid);
      }
      if (child.type === "Text" && child.material && originalTextColors.has(child.uuid)) {
        child.material.color.copy(originalTextColors.get(child.uuid));
      }
    });
  };

  const exportMap = async () => {
    if (!gl) {
      alert("Renderer (gl) nie jest dostępny! Eksport niemożliwy.");
      setLoading(false);
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 100));

    // Ukryj ściany i ustaw kolory eksportowe
    hideWalls(scene);
    const { originalMaterials, originalTextColors } = setExportColors(scene);

    // Ustaw wysoką rozdzielczość
    const exportWidth = 2000; // Dla testu mniejsza rozdzielczość!
    const exportHeight = 2000;
    const originalSize = gl.getSize(new THREE.Vector2());
    const originalPixelRatio = gl.getPixelRatio();

    gl.setSize(exportWidth, exportHeight, false);
    gl.setPixelRatio(1);

    if (camera && camera.updateProjectionMatrix) camera.updateProjectionMatrix();
    if (camera && camera.updateMatrixWorld) camera.updateMatrixWorld(true);

    gl.render(scene, camera);

    const dataUrl = gl.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'scene.png';
    link.click();

    gl.setSize(originalSize.x, originalSize.y, false);
    gl.setPixelRatio(originalPixelRatio);

    // Przywróć oryginalne kolory i widoczność ścian
    restoreOriginalColors(scene, originalMaterials, originalTextColors);
    showWalls(scene);

    setLoading(false);
    onClose();
  };

  return (
    <div>
      {isOpen && (
        <div className="export-modal">
          <h1>Eksportuj mapę</h1>

          <div className="export-modal__content">
            <div className="export-modal__content__item">
              <h2>Wybierz format eksportu</h2>
              <div className="export-modal__content__item__buttons">
                <button
                  className={`${exportFormat === "JPG" ? "active-button" : ""}`}
                  onClick={() => setExportFormat("JPG")}
                >
                  JPG
                </button>
                <button
                  className={`${exportFormat === "PDF" ? "active-button" : ""}`}
                  onClick={() => setExportFormat("PDF")}
                >
                  PDF
                </button>
              </div>
            </div>
            <div className="export-modal__content__item">
              <h2>Wybierz Dział</h2>
              <div className="export-modal__content__item__buttons">
                <select name="zone" id="zone">
                  <option value="1">Dział 1</option>
                  <option value="2">Dział 2</option>
                  <option value="3">Dział 3</option>
                </select>
              </div>
            </div>

            <div className="export-modal__content__item">
              <h2>Informacje o eksporcie</h2>
              <div className="export-modal__content__item__info">
                <p>Rozmiar eksportu: {width} x {height} pikseli</p>
                <p>Format: {exportFormat}</p>
                <p>Uwaga: Ściany zostaną ukryte, elementy będą białe z czarną czcionką</p>
              </div>
            </div>

            <div className="export-modal__content__item">
              <button className="export-button" onClick={() => exportMap()}>
                Eksportuj
              </button>
            </div>

            {/* Loader wyświetlany podczas eksportu */}
            {loading && (
              <div className="loader">
                <p>Ładowanie, proszę czekać...</p>
              </div>
            )}
          </div>

          <div className="close-button" onClick={() => onClose()}>
            <AiOutlineClose size={22} />
          </div>
        </div>
      )}
    </div>
  );
};
