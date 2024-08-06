import React from "react";
import "./LeftMenuComponent.scss";
import { RiCloseCircleLine } from "react-icons/ri";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL2 } from "../../env";
import { LeftMenuItem } from "./LeftMenuItem";
import { useParams } from "react-router-dom";

export const LeftMenuComponent = (props) => {
  const {
    leftMenuOpened,
    setLeftMenuOpened,
    setFilterModal,
    setDataType,
    changeColorAndText,
  } = props;
  const [menuStructure, setMenuStructure] = useState();
  const [getData, setGetData] = useState(false);
  const { shopId } = useParams();

  useEffect(() => {
    if (!getData) {
      axios
        .get(API_URL2 + `/VirtualStore/get-options/${shopId}`)
        .then((response) => {
          setMenuStructure(response.data);
          setGetData(true);
        });
    }
  }, [getData]);

  return (
    <div
      className={`left-menu-container ${
        leftMenuOpened ? "left-showMenu" : "left-hideMenu"
      }`}
    >
      <div className="modal-content">
        <div className="top-menu-content">
          <RiCloseCircleLine
            onClick={() => {
              setLeftMenuOpened(false);
            }}
          />
        </div>
        <div className="left-menu-main-content">
          {menuStructure &&
            menuStructure.map((item, key) => {
              return (
                <LeftMenuItem
                  key={key}
                  name={item.name}
                  color={item.color}
                  children={item.subOptions}
                  level={0}
                  setLeftMenuOpened={setLeftMenuOpened}
                  setFilterModal={setFilterModal}
                  setDataType={setDataType}
                  id={item.id}
                  dynamicLink={item.dynamicLink}
                  changeColorAndText={changeColorAndText}
                  parentId={item.id}
                />
              );
            })}
        </div>
        <div>{/*bottom*/}</div>
      </div>
    </div>
  );
};
