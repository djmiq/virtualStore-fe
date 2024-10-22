import React from "react";
import "./AddNewItemModal.scss";
import { API_URL2 } from "../../../env";
import axios from "axios";
import { Suspense } from "react";
import { AddItemToCanvas } from "../../models/AddItemToCanvas";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { IoMdClose } from "react-icons/io";

export const AddNewItemModal = (props) => {
  const {
    controlsRef,
    setObjectOnCanvas,
    catalogueRows,
    allObjects,
    setAddItemModalOpen,
    editMode,
  } = props;

  const { shopId, zoneId } = useParams();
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
      shapes: [
        {
          x: Number(posX) * -1,
          y: Number(posY),
          z: 0,
          width: element.width,
          depth: element.depth,
          height: element.height,
          rotation: 180,
          shapeId: element.shapeId,
        },
      ],
    };

    axios
      .put(API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes`, body)
      .then((result) => {
        if (result.status === 200) {
          const data = result.data;
          const body = {
            shapeUidList: data.addedUidList,
          };

          axios
            .post(
              API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/uid-filter`,
              body
            )
            .then((result) => {
              const data = result.data;
              const reversedData = data.map((el) => {
                el.x = el.x * -1;
                return el;
              });

              reversedData.forEach((el) => {
                setTimeout(() => {
                  AddItemToCanvas({
                    setObjectOnCanvas,
                    key: el.shapeUid,
                    shapeUid: el.shapeUid,
                    shapeId: el.shapeId,
                    address: el.address,
                    department: el.department,
                    shape: el.objectName,
                    color: el.color,
                    position: [el.x / 100, el.z / 100, el.y / 100],
                    allObjects: allObjects,
                    editMode: editMode,
                    rotation: el.rotation,
                  });
                  toast(`Poprawnie dodano element #${el.shapeUid}`, {
                    type: "success",
                  });
                }, 500);
              });
            });
        }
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
