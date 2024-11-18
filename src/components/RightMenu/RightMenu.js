import React from "react";
import { RiCloseCircleLine } from "react-icons/ri";
import { CenterMenuComponent } from "./CenterMenuComponent";
import "./RightMenu.scss";
import axios from "axios";
import { API_URL2 } from "../../env";

export const RightMenu = (props) => {
  const {
    rightMenuOpened,
    setRightMenuOpened,
    backgroundImage,
    setBackgroundImage,
    shopId,
    scaleBackground,
    setScaleBackground,
    setMapLoading,
  } = props;

  const setNewScale = (newScale) => {
    let data = new FormData();
    data.append("Scale", newScale); // Dodanie skali jako wartość

    const headers = {
      accept: "text/plain",
    };

    axios
      .post(API_URL2 + `/VirtualStore/Shop/${shopId}/pdfImage`, data, {
        responseType: "blob",
        headers,
      })
      .then((response) => {
        setScaleBackground(newScale);
      });
  };
  return (
    <div
      className={`menu-container ${rightMenuOpened ? "showMenu" : "hideMenu"}`}
    >
      <div className="modal-content">
        <div className="top-menu-content">
          <RiCloseCircleLine
            onClick={() => {
              setRightMenuOpened(false);
            }}
          />
        </div>
        <div style={{ padding: 8 }}>
          Ustawiona skala mapy:
          <input
            type="number"
            value={scaleBackground}
            onChange={(e) => {
              const value = e.target.value.replace(/,/g, ".");
              setNewScale(value);
            }}
          />
        </div>
        <div>
          <CenterMenuComponent
            shopId={shopId}
            backgroundImage={backgroundImage}
            setBackgroundImage={setBackgroundImage}
            scaleBackground={scaleBackground}
            setMapLoading={setMapLoading}
          />
        </div>
      </div>
    </div>
  );
};
