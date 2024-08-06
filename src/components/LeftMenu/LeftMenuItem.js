import React, { useEffect, useRef } from "react";
import { useState } from "react";
import { BsArrowDownShort, BsArrowUpShort } from "react-icons/bs";
import "./LeftMenuItem.scss";
import axios from "axios";
import { API_URL2 } from "../../env";
import { useParams } from "react-router-dom";

export const LeftMenuItem = (props) => {
  const [itemToogled, setItemToogled] = useState(true);

  const {
    children,
    setLeftMenuOpened,
    setFilterModal,
    setDataType,
    dynamicLink,
    changeColorAndText,
    parentId,
  } = props;
  const [childrenState, setChildrenState] = useState(children);
  const { shopId, zoneId } = useParams();
  const [parentIdState, setParentIdState] = useState(parentId);

  const itemRef = useRef();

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
        />
      );
    });
  }

  const clickHandle = (event) => {
    axios.get(dynamicLink).then((response) => {
      setParentIdState(props.id);
      setChildrenState(response.data);
      setItemToogled(false);
    });
    if (dynamicLink) {
    } else {
      if (arrayOfChildren.length > 0) {
        setItemToogled(false);
      } else {
        // setLeftMenuOpened(false);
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
          });
      }
      event.stopPropagation();
    }
  };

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
      <div style={itemStyle} onClick={(event) => clickHandle(event)}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ width: "100%" }}>
            <h5>{props.name}</h5>
            <div className={`children ${itemToogled ? "hidden" : "visible"}`}>
              {arrayOfChildren}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: "12px" }}>
            {arrayOfChildren.length > 0 ? (
              itemToogled ? (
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
