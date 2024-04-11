import React from "react";
import "./AddNewItemModal.scss";
import { API_URL } from "../../../env";
import axios from "axios";
import { Suspense } from "react";
import { AddItemToCanvas } from "../../models/AddItemToCanvas";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { IoMdClose } from "react-icons/io";
import { ActionsHistory } from "../../ActionsHistory/ActionsHistory";

export const AddNewItemModal = (props) => {
  const {
    controlsRef,
    setObjectOnCanvas,
    catalogueRows,
    allObjects,
    setAddItemModalOpen,
    transformControlsMode,
  } = props;

  const { shopId } = useParams();
  let posX;
  let posY;
  if (
    !isNaN(controlsRef.current.target.x) &&
    !isNaN(controlsRef.current.target.z)
  ) {
    posX = Number(controlsRef.current.target.x * 100).toFixed(0);
    posY = Number(controlsRef.current.target.z * 100).toFixed(0);
  } else {
    posX = 0;
    posY = 0;
  }
  const addObjectToCanvasHandler = (element) => {
    let body = {
      shopId: shopId,
      items: [
        {
          uniqueId: 0,
          shapeId: element.shapeId,
          objectName: element.name,
          color: element.color,
          x: posX,
          y: posY * -1,
          w: element.width,
          h: element.height,
          rotation: 0,
          rX: 0,
          rY: 0,
          rZ: 0,
        },
      ],
    };

    const headers = {
      "Content-Type": "application/json",
    };

    axios
      .post(API_URL + "/VirtualStore/newElement", JSON.stringify(body), {
        headers,
      })
      .then((result) => {
        result.data.items.forEach((item) => {
          // console.log(item);
          setTimeout(() => {
            AddItemToCanvas({
              setObjectOnCanvas,
              catalogue: catalogueRows,
              key: item.uniqueId,
              rX: item.rX,
              rY: item.rY,
              rZ: item.rZ,
              uniqueId: item.uniqueId,
              shapeId: item.shapeId,
              address: item.address,
              department: item.department,
              shape: item.objectName,
              color: item.color,
              position: [
                item.x / 100,
                item.z / 100 + item.h / 100 / 4,
                (item.y / 100) * -1,
              ],
              shelfs: item.shelfs,
              allObjects: allObjects,
              rotation: item.rotation,
              controlsRef: controlsRef.current,
              x1: item.x1_frame,
              x2: item.x2_frame,
              y1: item.y1_frame,
              y2: item.y2_frame,
              attributes: item.attributes,
            });
          }, 1000);
        });
        toast("Poprawnie dodano element", { type: "success" });
        ActionsHistory({
          action: {
            type: "add",
            items: result.data.items,
            timestamp: Date.now(),
          },
        });
      })
      .catch((err) => {
        console.log(err);
      });
    props.setAddItemModalOpen(false);
  };

  return (
    <div className="add-new-item-modal-container">
      <div
        className="close-modal-icon"
        onClick={() => {
          setAddItemModalOpen(false);
        }}
      >
        <IoMdClose />
      </div>
      <Suspense fallback={<h1>Ładowanie...</h1>}>
        <div className="list-container">
          {catalogueRows.map((el, index) => {
            if (el.visible) {
              return (
                <div
                  key={index}
                  className={`item`}
                  onClick={() => addObjectToCanvasHandler(el)}
                >
                  {el.name}
                </div>
              );
            } else {
              return null;
            }
          })}
        </div>
      </Suspense>
    </div>
  );
};
