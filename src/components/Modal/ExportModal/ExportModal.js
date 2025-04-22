import React, { useEffect, useState } from "react";
import "./ExportModal.scss";
import { AiOutlineClose } from "react-icons/ai";
import * as THREE from "three";
import { PDFDocument } from "pdf-lib";

export const ExportModal = ({ isOpen, onClose, scene, camera }) => {
  const [exportFormat, setExportFormat] = useState("JPG");
  const [maxTextureSize, setMaxTextureSize] = useState(16384); // Domyślna wartość
  const [width, setWidth] = useState(16384); // Domyślna wartość
  const [height, setHeight] = useState(16384); // Domyślna wartość
  const [ratio, setRatio] = useState(1); // Początkowy stosunek szerokości do wysokości
  const tileSize = 1024; // Rozmiar kafelka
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
    const canvas = document.createElement("canvas");
    if (canvas.width > canvas.height) {
      setWidth(maxTextureSize);
      setHeight(maxTextureSize / ratio);
    } else {
      setWidth(maxTextureSize * ratio);
      setHeight(maxTextureSize);
    }
  }, [ratio]);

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

  // Funkcja renderująca kafelki
  const renderTile = (
    renderer,
    scene,
    camera,
    offsetX,
    offsetY,
    tileWidth,
    tileHeight,
    canvasContext,
    fullWidth,
    fullHeight
  ) => {
    camera.setViewOffset(
      fullWidth,
      fullHeight,
      offsetX,
      offsetY,
      tileWidth,
      tileHeight
    );
    renderer.render(scene, camera);
    const canvas = renderer.domElement;
    canvasContext.drawImage(
      canvas,
      0,
      0,
      tileWidth,
      tileHeight,
      offsetX,
      offsetY,
      tileWidth,
      tileHeight
    );
    camera.clearViewOffset();
  };

  const exportMap = async () => {
    setLoading(true); // Uruchomienie ładowania

    // Ukryj obiekt o UUID="floor" na czas renderowania
    hideObjectByUUID(scene, "floor");

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const canvasContext = canvas.getContext("2d");

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      preserveDrawingBuffer: true, // Pozostawienie zawartości canvasu po renderowaniu
    });
    renderer.setSize(tileSize, tileSize);
    renderer.setClearColor(0xffffff, 1);

    // Renderowanie kafelków
    for (let y = 0; y < height; y += tileSize) {
      for (let x = 0; x < width; x += tileSize) {
        const tileWidth = Math.min(tileSize, width - x);
        const tileHeight = Math.min(tileSize, height - y);
        renderTile(
          renderer,
          scene,
          camera,
          x,
          y,
          tileWidth,
          tileHeight,
          canvasContext,
          width,
          height
        );
      }
    }

    // Przywróć widoczność obiektu o UUID="floor" po renderowaniu
    showObjectByUUID(scene, "floor");

    // Eksportowanie danych do pliku
    if (exportFormat === "JPG") {
      const dataUrl = canvas.toDataURL("image/jpeg", 1.0); // 1.0 oznacza maksymalną jakość JPEG
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "scene.jpg";
      link.click();
    } else if (exportFormat === "PDF") {
      const dataUrl = canvas.toDataURL("image/jpeg", 1.0);
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([width, height]);
      const jpgImage = await pdfDoc.embedJpg(dataUrl);
      page.drawImage(jpgImage, {
        x: 0,
        y: 0,
        width: width,
        height: height,
      });
      const pdfBytes = await pdfDoc.save();

      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "scene.pdf";
      link.click();
    }

    setLoading(false); // Zakończenie ładowania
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
