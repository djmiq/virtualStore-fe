import "./InventoryModal.scss";
import { useEffect, useState } from "react";
import { Select } from "./Select";
import { FaPrint } from "react-icons/fa";
import { FaPlus, FaMinus } from "react-icons/fa";
import { uniqueId } from "lodash";

export const InventoryModal = (props) => {
  const { selected } = props;
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [statuses, setStatuses] = useState([
    {
      statusId: 0,
      statusName: "Do liczenia",
      color: null,
    },
    {
      statusId: 1,
      statusName: "W trakcie liczenia",
      color: null,
    },
    {
      statusId: 2,
      statusName: "Policzone",
      color: null,
    },
    {
      statusId: 3,
      statusName: "Do kontroli",
      color: null,
    },
    {
      statusId: 4,
      statusName: "Skontrolowane",
      color: null,
    },
    {
      statusId: 5,
      statusName: "Zakończone",
      color: null,
    },
  ]);

  const [ifPrint, setIfPrint] = useState(false);
  const [ifAddToInventory, setIfAddToInventory] = useState(false);
  const [ifRemoveFromInventory, setIfRemoveFromInventory] = useState(false);

  const sendRequest = async () => {
    let bodyItems = [];
    selected.forEach((item) => {
      bodyItems.push({
        uniqueId: item.userData.objectId,
        address: item.userData.address,
        newStatusId: selectedStatus?.statusId || null,
        ifPrint: ifPrint,
        ifAddToInventory: ifAddToInventory,
        ifRemoveFromInventory: ifRemoveFromInventory,
      });
    });

    console.log(bodyItems);
    // setIfPrint(false);
    // setIfAddToInventory(false);
    // setIfRemoveFromInventory(false);
    // setSelectedStatus(null);
  };

  useEffect(() => {
    if (
      selectedStatus ||
      ifPrint ||
      ifAddToInventory ||
      ifRemoveFromInventory
    ) {
      sendRequest();
    }
  }, [selectedStatus, ifPrint, ifAddToInventory, ifRemoveFromInventory]);

  return (
    <>
      {selected && selected.length > 0 && (
        <div className="inventory-modal-container">
          <div>
            <h1>Zaznaczone ({selected.length})</h1>
            <div
              style={{
                marginBottom: 8,
              }}
            >
              Zmiana statusu
            </div>
            <Select items={statuses} onChangeValue={setSelectedStatus} />
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 8,
              cursor: "pointer",
              borderTop: "1px solid #555",
              padding: "8px 0",
              alignItems: "center",
            }}
            onClick={() => setIfPrint(!ifPrint)}
          >
            <div>
              <FaPrint size={15} />
            </div>
            <div style={{ marginLeft: 8 }}>Drukuj plachty</div>
          </div>
          <div
            style={{
              display: "flex",
              cursor: "pointer",
              borderTop: "1px solid #555",
              padding: "8px 0",
              alignItems: "center",
            }}
            onClick={() => setIfAddToInventory(!ifAddToInventory)}
          >
            <div>
              <FaPlus size={15} />
            </div>
            <div style={{ marginLeft: 8 }}>Dodaj do obszaru inventory</div>
          </div>
          <div
            style={{
              display: "flex",
              cursor: "pointer",
              borderTop: "1px solid #555",
              padding: "8px 0",
              alignItems: "center",
            }}
            onClick={() => setIfRemoveFromInventory(!ifRemoveFromInventory)}
          >
            <div>
              <FaMinus size={15} />
            </div>
            <div style={{ marginLeft: 8 }}>Usuń z obszaru inventory</div>
          </div>
        </div>
      )}

      <div className="inventory-legend">
        <div style={{ fontWeight: "bold" }}>LEGENDA:</div>
        <div>
          {statuses.map((item) => (
            <div
              key={item.statusId}
              style={{
                padding: 8,
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  backgroundColor: item.color || "white",
                  borderRadius: 8,
                  marginRight: 8,
                }}
              ></div>
              <div>{item.statusName}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
