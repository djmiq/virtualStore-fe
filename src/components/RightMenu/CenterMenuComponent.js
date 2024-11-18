import React from "react";
import "./CenterMenuComponent.scss";
import { AiFillCloseCircle } from "react-icons/ai";
import axios from "axios";
import { API_URL2 } from "../../env";

export const CenterMenuComponent = (props) => {
  const { backgroundImage, setBackgroundImage, shopId, setMapLoading } = props;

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
          // refresh app
          window.location.reload();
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
          <img src={backgroundImage} alt="" />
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
