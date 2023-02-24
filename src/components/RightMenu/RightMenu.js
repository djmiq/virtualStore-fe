import React from "react";
import { RiCloseCircleLine } from "react-icons/ri";
import { CenterMenuComponent } from "./CenterMenuComponent";
import "./RightMenu.scss";

export const RightMenu = (props) => {
  const {
    rightMenuOpened,
    setRightMenuOpened,
    backgroundImage,
    setBackgroundImage,
    shopId,
    scaleBackground,
  } = props;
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
        <div>
          <CenterMenuComponent
            shopId={shopId}
            backgroundImage={backgroundImage}
            setBackgroundImage={setBackgroundImage}
            scaleBackground={scaleBackground}
          />
        </div>
        <div>{/*bottom*/}</div>
      </div>
    </div>
  );
};
