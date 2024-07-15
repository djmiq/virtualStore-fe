import { useEffect, useState } from "react";
import "./RightAdvancedMenu.scss";
import { RxDot, RxDotFilled } from "react-icons/rx";
import { FaHistory } from "react-icons/fa";

import { Tooltip as ReactTooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { RightAdvancedMenuSection } from "./RightAdvancedMenuSection";
import { SetElementAddress } from "./SetElementAddress";
import { useParams } from "react-router-dom";
import { API_URL2 } from "../../env";
import axios from "axios";

export const RightAdvancedMenu = (props) => {
  const {
    advancedMenuActive,
    selected,
    setContextMenuAction,
    setObjectOnCanvas,
    allObjects,
    setArrayItemsToRemove,
    setArrayItemsToAdd,
    splitElements,
    changeAddressOfElement,
    objectOnCanvas,
  } = props;
  const [activeItem, setActiveItem] = useState(0);
  const [slices, setSlices] = useState(2);
  const [historyMode, setHistoryMode] = useState(false);
  const [resetModeValue, setResetModeValue] = useState(null);
  const { shopId } = useParams();
  const resetHandle = () => {
    const body = {
      shopId: shopId,
      dateTime: resetModeValue,
    };

    // axios.post(API_URL2 + "/VirtualStore/postHistoryBack", body).then((res) => {
    //   if (res.data.status === "OK") {
    //     window.location.reload();
    //   }
    // });
  };

  useEffect(() => {
    setActiveItem(0);
  }, [advancedMenuActive]);

  return (
    <div
      className={`right-advanced-menu ${
        advancedMenuActive ? "active-right-advanced-menu" : ""
      }`}
    >
      <div className="item-container">
        {selected.map((item, key) => {
          return (
            <>
              <div
                key={key}
                className="menu-item"
                style={{
                  marginLeft: -1 * activeItem * 25 + "vw",
                  left: key * 25 + "vw",
                }}
              >
                <h5 style={{ textAlign: "center" }}>
                  Item #{item.uuid} - {item.address}
                </h5>
                <hr />
                {/* Set Address */}
                <SetElementAddress
                  item={item}
                  setArrayItemsToRemove={setArrayItemsToRemove}
                  setArrayItemsToAdd={setArrayItemsToAdd}
                  selected={selected}
                  changeAddressOfElement={changeAddressOfElement}
                />
                <RightAdvancedMenuSection
                  key={key}
                  attributes={item.userData.attributes}
                  activeItem={item}
                  setContextMenuAction={setContextMenuAction}
                  setObjectOnCanvas={setObjectOnCanvas}
                  allObjects={allObjects}
                  objectOnCanvas={objectOnCanvas}
                  setArrayItemsToRemove={setArrayItemsToRemove}
                />
                <div className="button-row">
                  <button
                    onClick={() => {
                      setContextMenuAction("clearAddresses");
                    }}
                  >
                    Wyczyść
                  </button>
                  <div style={{ display: "flex" }}>
                    <input
                      type="number"
                      defaultValue={slices}
                      onChange={(e) => {
                        setSlices(Number(e.target.value));
                      }}
                    />
                    <button
                      onClick={() => {
                        splitElements(item.uuid, slices);
                      }}
                    >
                      Podziel
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setHistoryMode(!historyMode);
                    }}
                    style={{
                      flex: 0,
                      aspectRatio: "1/1",
                      height: "33px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FaHistory />
                  </button>
                </div>

                {historyMode && (
                  <div className="button-row">
                    <input
                      type="datetime-local"
                      onChange={(e) => {
                        setResetModeValue(e.target.value);
                      }}
                    />
                    <button
                      onClick={() => {
                        resetHandle();
                      }}
                    >
                      Resetuj
                    </button>
                  </div>
                )}
              </div>
            </>
          );
        })}
      </div>
      <div className="pagination">
        {selected.map((item, key) => {
          return (
            <div
              key={key}
              id={`item-${key}`}
              data-tooltip-content="test"
              data-tooltip-id="showTooltip"
              className={`page-item`}
              onClick={() => {
                setActiveItem(key);
              }}
            >
              {key === activeItem ? (
                <RxDotFilled size={25} />
              ) : (
                <RxDot size={25} />
              )}
              <ReactTooltip
                anchorId={`item-${key}`}
                place="top"
                html={`<b>${item.address}</b>`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
