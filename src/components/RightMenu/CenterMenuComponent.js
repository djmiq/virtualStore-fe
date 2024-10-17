import React from "react";
import "./CenterMenuComponent.scss";
import { AiFillCloseCircle } from "react-icons/ai";
import axios from "axios";
import { API_URL2 } from "../../env";
import { toast } from "react-toastify";
import * as THREE from "three";

export const CenterMenuComponent = (props) => {
  const { backgroundImage, setBackgroundImage, shopId, setMapLoading } = props;

  const getBackgroundImage = (shopId) => {
    axios
      .get(API_URL2 + `/VirtualStore/Shop/${shopId}/image`)
      .then((response) => {
        if (response.status === 200) {
          const base64Image = response.data.image;
          const img = new Image();
          img.src = `data:image/jpeg;base64,${base64Image}`; // Lub "image/png" zależnie od formatu

          img.onload = () => {
            // Po załadowaniu obrazka, tworzymy teksturę
            const texture = new THREE.Texture(img);
            texture.needsUpdate = true;

            // Ustawiamy teksturę w state
            setBackgroundImage(texture);
            setTimeout(() => {
              setMapLoading(false);
            }, 1000);
          };

          console.log("Base64 Image:", base64Image); // Zapisanie w konsoli, jeżeli potrzeba
        }
      });
  };

  function fileHandler(file) {
    let data = new FormData();
    data.append("File", file); // Dodanie pliku jako "File"
    data.append("Scale", "1"); // Dodanie skali jako wartość

    const headers = {
      accept: "text/plain",
      // Ważne jest, aby nie dodawać "Content-Type: multipart/form-data",
      // ponieważ przeglądarka automatycznie ustawi odpowiednie nagłówki przy użyciu FormData
    };

    setMapLoading(true);
    axios
      .post(API_URL2 + `/VirtualStore/Shop/${shopId}/pdfImage`, data, {
        responseType: "blob",
        headers,
      })
      .then((response) => {
        if (response.status === 200) {
          getBackgroundImage(shopId);
        }
      })
      .catch((error) => {
        console.error("Error uploading file:", error);
        setMapLoading(false); // Zatrzymanie loadera w przypadku błędu
      });
  }

  function eraseMap() {
    setBackgroundImage(null);
  }

  return (
    <>
      <h4>Własne zdjęcie tła:</h4>
      {backgroundImage && (
        <div className="image-container">
          <div className="close-button" onClick={() => eraseMap()}>
            <AiFillCloseCircle />
          </div>
          <img src={backgroundImage} alt="Podglad Mapy" />
        </div>
      )}
      {!backgroundImage && (
        <>
          <form encType="multipart/form-data" action="">
            <input
              type="file"
              name="myImage"
              onChange={(event) => {
                fileHandler(event.target.files[0]);
              }}
            />
          </form>
        </>
      )}
    </>
  );
};
