import React, { useState } from "react";
import "./RightToolbar.scss";
import { BiMove, BiCrop, BiSave, BiMagnet } from "react-icons/bi";
import {
  TbColumnInsertLeft,
  TbColumnInsertRight,
  TbRotate,
  TbRotate2,
  TbArrowLeftSquare,
  TbArrowRightSquare,
  TbNumber1,
  TbNumber2,
} from "react-icons/tb";
import {
  BsBadge3D,
  BsAlignStart,
  BsAlignEnd,
  BsAlignTop,
  BsAlignBottom,
} from "react-icons/bs";
import { MdDeleteForever, MdAddCircleOutline } from "react-icons/md";
import { BiSelection } from "react-icons/bi";
import { AddItemToCanvas } from "../models/AddItemToCanvas";
import { API_URL } from "../../env";
import axios from "axios";
import { useParams } from "react-router-dom";
import { SaveConfigToAPI } from "../models/SaveConfigToAPI";

export const RightToolbar = (props) => {
  const {
    showGrid,
    setShowGrid,
    step,
    setStep,
    copyStepModal,
    setActiveMoveItemModal,
    setTransformControlsMode,
    transformControlsMode,
    sceneData,
    activeItem,
    setObjectOnCanvas,
    objectOnCanvas,
    setSelected,
    view2D,
    setView2D,
    controlsRef,
    rotate15degMode,
    setRotate15degMode,
    activeArray,
    setAddItemModalOpen,
    setLeftMenuOpened,
  } = props;

  let { shopId } = useParams();

  const change2DHandler = () => {
    if (view2D) {
      controlsRef.current.object.position._y = 99.99999;
    } else {
      controlsRef.current.object.position._y = 45;
    }
    setView2D(!view2D);
  };

  const addItemMenuHandler = () => {
    setAddItemModalOpen(true);
    setLeftMenuOpened(false);
  };

  return (
    <div className="top-menu-container">
      <div
        className={`item ${view2D ? "disabled" : "active"}`}
        onClick={() => change2DHandler()}
      >
        <BsBadge3D />
      </div>
      <div
        className={`item separator ${showGrid ? "active" : "disabled"}`}
        onClick={() => setShowGrid(!showGrid)}
      >
        <BiSelection />
      </div>
      <div
        className={`item ${
          transformControlsMode === "translate" ? "active" : "disabled"
        }`}
        onClick={() => setTransformControlsMode("translate")}
      >
        <BiMove />
      </div>
      <div
        className={`item ${
          transformControlsMode === "rotate" ? "active" : "disabled"
        }`}
        onClick={() => setTransformControlsMode("rotate")}
      >
        <TbRotate />
      </div>
      <div
        className={`item ${rotate15degMode ? "active" : "disabled"}`}
        onClick={() => setRotate15degMode(!rotate15degMode)}
      >
        <TbRotate2 />
      </div>
      <div
        className={`item separator ${
          transformControlsMode === "scale" ? "active" : "disabled"
        }`}
        onClick={() => setTransformControlsMode("scale")}
      >
        <BiCrop />
      </div>
      <div
        className={`item ${activeItem ? "active" : "disabled"} separator`}
        onClick={() => addItemMenuHandler()}
      >
        <MdAddCircleOutline />
      </div>
      <div
        className={`item ${props.itemEdited ? "active" : "disabled"}`}
        onClick={() =>
          SaveConfigToAPI({
            shopId: shopId,
            sceneData: sceneData,
            setItemEdited: props.setItemEdited,
          })
        }
      >
        <BiSave />
      </div>
    </div>
  );
};
