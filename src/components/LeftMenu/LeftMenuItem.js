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
        <div
          style={styleIcon}
          onClick={() => {
            getExcelReport();
          }}
        >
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
    setPickingWalkId,
  } = props;

  // Definiowanie stanów childrenState i parentIdState
  const [childrenState, setChildrenState] = useState(children);
  const [childrenStateFull, setChildrenStateFull] = useState(children);
  const { shopId, zoneId } = useParams();
  const [parentIdState, setParentIdState] = useState(parentId);
  // Definiowanie stanu itemToogled z początkową wartością true
  const [itemToogled, setItemToogled] = useState(!toogleChildren);
  const [searchValue, setSearchValue] = useState("");
  const [alternative, setAlternative] = useState(false);

  // Tworzenie referencji do elementu
  const itemRef = useRef();

  // Tworzenie tablicy dzieci
  let arrayOfChildren = [];
  if (childrenState) {
    childrenState.forEach((child, key) => {
      const id = child.id;
      const splitedId = id.split(";");
      const element = (
        <LeftMenuItem
          key={key}
          name={alternative ? splitedId[1] : child.name}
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
          setPickingWalkId={setPickingWalkId}
        />
      );
      arrayOfChildren.push(element);
    });
  }

  // Funkcja obsługująca kliknięcie elementu
  const clickHandle = (event) => {
    if (dynamicLink) {
      axios.get(dynamicLink).then((response) => {
        setParentIdState(props.id);
        setChildrenState(response.data);
        setChildrenStateFull(response.data);
        setItemToogled(false);
      });
    } else {
      if (arrayOfChildren.length > 0) {
        setItemToogled(false);
      } else {
        const propsId = props.id;
        const splitedId = propsId.split(";");
        setPickingWalkId(splitedId[1]);
        if (parentId === "3") {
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
        } else {
          axios
            .get(
              API_URL2 +
                `/VirtualStore/Shop/${shopId}/${zoneId}/get-report/` +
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
      }
      event.stopPropagation();
    }
  };

  const getExcelReport = () => {
    axios
      .get(
        API_URL2 +
          `/VirtualStore/Shop/${shopId}/${zoneId}/get-excel-report/` +
          parentId +
          "|" +
          props.id
      )
      .then((response) => {
        const csv = response.data;
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "report.csv";
        a.click();
      });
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
    setChildrenStateFull(children);
  }, [children]);

  useEffect(() => {
    setItemToogled(!toogleChildren);
  }, [toogleChildren]);

  useEffect(() => {
    if (searchValue) {
      const filteredChildren = childrenStateFull.filter((child) => {
        // fiter by id or name
        return (
          child.id.includes(searchValue) || child.name.includes(searchValue)
        );
      });
      setChildrenState(filteredChildren);
    } else {
      setChildrenState(childrenStateFull);
    }
  }, [searchValue]);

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

            {props.name === "Picking Ocado" &&
            props.children &&
            props.children.length > 0 ? (
              <div>
                <input
                  type="text"
                  placeholder="Wyszukaj..."
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                  }}
                />
              </div>
            ) : (
              ""
            )}

            <div className={`children ${itemToogled ? "hidden" : "visible"}`}>
              {arrayOfChildren}
            </div>
          </div>
          <div
            style={{ display: "flex", marginTop: "12px", position: "relative" }}
          >
            {props.name === "Picking Ocado" ? (
              <div
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "15px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    marginRight: "5px",
                    fontSize: 12,
                    whiteSpace: "nowrap",
                  }}
                >
                  Adr. alternatywne
                </div>
                <div
                  onClick={() => setAlternative(true)}
                  style={{
                    cursor: "pointer",
                    backgroundColor: alternative ? "#4988BC" : "#444444",
                    padding: "5px",
                    borderRadius: "5px",
                    marginRight: "5px",
                  }}
                >
                  TAK
                </div>
                <div
                  onClick={() => setAlternative(false)}
                  style={{
                    cursor: "pointer",
                    backgroundColor: alternative ? "#444444" : "#4988BC",
                    padding: "5px",
                    borderRadius: "5px",
                  }}
                >
                  NIE
                </div>
              </div>
            ) : (
              ""
            )}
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
