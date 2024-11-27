import React, { useEffect, useRef } from "react";
import { MdOutlineRemoveRedEye, MdDownload } from "react-icons/md";
import { useState } from "react";
import { BsArrowDownShort, BsArrowUpShort } from "react-icons/bs";
import "./LeftMenuItem.scss";
import axios from "axios";
import { API_URL2 } from "../../env";
import { useParams } from "react-router-dom";

// Komponent LeftMenuItem
export const LeftMenuItem = (props) => {
  function OcadoIcons() {
    const styleIcon = {
      backgroundColor: "#555",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      borderRadius: "50%",
      width: "20px",
      height: "20px",
      marginLeft: "5px",
    };
    return (
      <div style={{ display: "flex" }}>
        <div style={styleIcon}>
          <MdOutlineRemoveRedEye />
        </div>
        <div style={styleIcon}>
          <MdDownload />
        </div>
      </div>
    );
  }
  // Destrukturyzacja propsów
  const {
    children,
    setLeftMenuOpened,
    setFilterModal,
    setDataType,
    dynamicLink,
    changeColorAndText,
    parentId,
    pickingDate,
    setPickingDate,
    disableClicking,
    toogleChildren,
    setOcadoPickingPoints,
    ocadoItems,
  } = props;

  // Definiowanie stanów childrenState i parentIdState
  const [childrenState, setChildrenState] = useState(children);
  const { shopId, zoneId } = useParams();
  const [parentIdState, setParentIdState] = useState(parentId);
  // Definiowanie stanu itemToogled z początkową wartością true
  const [itemToogled, setItemToogled] = useState(!toogleChildren);

  // Tworzenie referencji do elementu
  const itemRef = useRef();

  // Tworzenie tablicy dzieci
  let arrayOfChildren = [];
  if (childrenState) {
    childrenState.forEach((child, key) => {
      arrayOfChildren.push(
        <LeftMenuItem
          key={key}
          name={child.name}
          color={child.color}
          level={props.level + 1}
          children={child.subOptions}
          id={child.id}
          parentId={parentIdState}
          setLeftMenuOpened={setLeftMenuOpened}
          setFilterModal={setFilterModal}
          setDataType={setDataType}
          changeColorAndText={changeColorAndText}
          dynamicLink={child.dynamicLink}
          setOcadoPickingPoints={setOcadoPickingPoints}
          ocadoItems={parentIdState === "3" ? true : false}
        />
      );
    });
  }

  // Funkcja obsługująca kliknięcie elementu
  const clickHandle = (event) => {
    axios.get(dynamicLink).then((response) => {
      setParentIdState(props.id);
      setChildrenState(response.data);
      setItemToogled(false);
    });
    if (dynamicLink) {
      // Jeśli dynamicLink jest zdefiniowany, wykonaj powyższe operacje
    } else {
      if (arrayOfChildren.length > 0) {
        setItemToogled(false);
      } else {
        axios
          .get(
            API_URL2 +
              `/VirtualStore/Shop/${shopId}/${zoneId}/get-report/` +
              parentId +
              "|" +
              props.id
          )
          .then((response) => {
            setLeftMenuOpened(false);
            changeColorAndText(response.data);
            if (props.parentId === "3") {
              setOcadoPickingPoints(response.data);
            }
          });
      }
      event.stopPropagation();
    }
  };

  // Definiowanie stylu elementu
  const itemStyle = {
    marginLeft: props.level > 0 ? "1px" : "0",
    borderLeft: "5px solid " + props.color,
    minHeight: "30px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "5px",
    marginBottom: "5px",
    paddingLeft: "6px",
    cursor: "pointer",
    zIndex: props.level,
  };

  useEffect(() => {
    setChildrenState(children);
  }, [children]);

  useEffect(() => {
    setItemToogled(!toogleChildren);
  }, [toogleChildren]);

  return (
    <div
      ref={itemRef}
      className="left-menu-item"
      style={{ width: "100%" }}
      onMouseOver={() => {
        if (!itemToogled) {
          itemRef.current.style.backgroundColor = "#333333";
        } else {
          itemRef.current.style.backgroundColor = "#444444";
        }
      }}
      onMouseLeave={() => {
        itemRef.current.style.backgroundColor = "#333333";
      }}
    >
      <div
        style={itemStyle}
        onClick={(event) => {
          if (!disableClicking) {
            clickHandle(event);
          }
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ width: "100%" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h5>{props.name}</h5>
              {props.ocadoItems ? <OcadoIcons /> : ""}
            </div>

            {props.name === "Picking Ocado" ? (
              <div>
                <input
                  type="date"
                  value={pickingDate}
                  onChange={(e) => {
                    setPickingDate(e.target.value);
                  }}
                />
              </div>
            ) : (
              ""
            )}

            <div
              className={`children ${
                itemToogled || !toogleChildren ? "hidden" : "visible"
              }`}
            >
              {arrayOfChildren}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: "12px" }}>
            {arrayOfChildren.length > 0 ? (
              itemToogled || !toogleChildren ? (
                <BsArrowDownShort />
              ) : (
                <BsArrowUpShort />
              )
            ) : (
              ""
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
