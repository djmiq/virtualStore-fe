import "./TopBar.scss";
import { BiChevronDown } from "react-icons/bi";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { IoClose } from "react-icons/io5";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export const TopBar = (props) => {
  const [toogledMenu, setToogledMenu] = useState(false);
  const { zones, shopname, setCenterAtElementAddress, pickingWalkId } = props;
  const navigate = useNavigate();
  const { shopId, uids, selectedId, editMode, zoneId } = useParams();
  const [searchValue, setSearchValue] = useState("");

  const query = useQuery();
  const inventoryModeQ = query.get("inventoryMode");

  const currentZoneName = _.find(zones, function (o) {
    return o.zoneId == zoneId;
  });

  const toogleZonesMenu = () => {
    setToogledMenu(!toogledMenu);
  };

  const setZone = (zoneId) => {
    navigate(`/${editMode}/${shopId}/${zoneId}/${uids}/${selectedId}`);
    navigate(0);
    setToogledMenu(false);
  };

  return (
    <>
      <div className="top-bar-contaienr">
        {editMode !== "2" && (
          <div
            className="change-zone-container"
            onClick={() => {
              toogleZonesMenu();
            }}
          >
            {currentZoneName ? currentZoneName.zoneName : "Wybierz strefę"}{" "}
            <BiChevronDown />
          </div>
        )}

        {editMode !== "2" && toogledMenu && (
          <div className="zones-menu">
            {zones.map((item, key) => {
              return (
                <div
                  key={key}
                  className="item"
                  onClick={() => setZone(item.zoneId)}
                >
                  {item.zoneId}. {item.zoneName}
                </div>
              );
            })}
          </div>
        )}
        <div>{shopname}</div>
        {pickingWalkId && (
          <div>
            <br />
            {pickingWalkId}
          </div>
        )}
        {inventoryModeQ === "true" && (
          <div
            style={{
              marginLeft: 8,
              padding: "4px 8px",
              borderLeft: "1px solid #555",
              display: "flex",
              alignItems: "center",
            }}
          >
            Skanuj adres:
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
              }}
            >
              <input
                style={{
                  bordeRadius: "8px",
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  color: "white",
                  fontSize: "1em",
                  outline: "none",
                  border: "1px solid #444",
                  marginLeft: 8,
                }}
                value={searchValue}
                type="text"
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.keyCode === 13) {
                    setCenterAtElementAddress(searchValue);
                  }
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "50%",
                  transform: "translate(0, -40%)",
                  cursor: "pointer",
                  zIndex: 100,
                }}
                onClick={() => {
                  setSearchValue("");
                }}
              >
                <IoClose size={15} />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
