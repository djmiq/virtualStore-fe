import "./InventoryModal.scss";
import { useEffect, useState } from "react";
import { Select } from "./Select";
import { FaPrint } from "react-icons/fa";
import { FaPlus, FaMinus } from "react-icons/fa";
import axios from "axios";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export const InventoryModal = (props) => {
  const { selected, changeColorAndText } = props;
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [statictics, setStatictics] = useState([]);

  const [ifPrint, setIfPrint] = useState(false);
  const [ifAddToInventory, setIfAddToInventory] = useState(false);
  const [ifRemoveFromInventory, setIfRemoveFromInventory] = useState(false);
  const query = useQuery();
  const shopIdQ = query.get("shopIdQ");
  const reportIdQ = query.get("reportIdQ");
  let inventoryId = "";

  if (reportIdQ && reportIdQ.length > 0) {
    inventoryId = reportIdQ.split("|")[1];
  }
  const sendRequest = async () => {
    selected.forEach((item) => {
      if (selectedStatus?.statusId || selectedStatus?.statusId === 0)
        axios
          .post(
            "https://panelweb-dev.pl.auchan.com/mApps/CloudPickerStore_api/saveStatuses",
            {
              shopId: shopIdQ,
              inventoryId: Number(inventoryId),
              statuses: [
                {
                  id: item.userData.objectId,
                  address: item.userData.address,
                  newStatusId: selectedStatus?.statusId,
                  ifPrint: ifPrint,
                  ifAddToInventory: ifAddToInventory,
                  ifRemoveFromInventory: ifRemoveFromInventory,
                },
              ],
            }
          )
          .then((response) => {
            if (response.data.status.success) {
              changeColorAndText(selected, selectedStatus.color);
            } else {
              toast.error(response.data.status.message, { type: "error" });
            }
          });
    });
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
    // eslint-disable-next-line
  }, [selectedStatus, ifPrint, ifAddToInventory, ifRemoveFromInventory]);

  useEffect(() => {
    axios
      .post(
        "https://panelweb-dev.pl.auchan.com/mApps/CloudPickerStore_api/getStatuses",
        {}
      )
      .then((response) => {
        setStatuses(response.data.statuses);
      });

    axios
      .post(
        "https://panelweb-dev.pl.auchan.com/mApps/CloudPickerStore_api/GetStatistics",
        {
          inventoryId: Number(inventoryId),
          shopId: Number(shopIdQ),
        }
      )
      .then((response) => {
        setStatictics(response.data.statistics);
      });
    // eslint-disable-next-line
  }, []);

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
        <div
          style={{ flex: 1, justifyContent: "space-between", height: "100%" }}
        >
          <div style={{ fontWeight: "bold" }}>LEGENDA:</div>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {statuses.map((item) => (
              <div
                key={item.statusId}
                style={{
                  padding: 4,
                  display: "flex",
                  alignItems: "center",
                  width: "40%",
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
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: "bold" }}>INFORMACJE:</div>
          <div className="inventory-info">
            {statictics ? (
              <table>
                <thead>
                  <td>Data inwent.</td>
                  <td>Sektor</td>
                  <td>Adresy do inwent.</td>
                  <td>Adresy zeskanowane</td>
                  <td>Druk do kontroli</td>
                  <td>Druk po kontoli</td>
                  <td>Wynik</td>
                </thead>
                <tr>
                  <td>
                    {moment(statictics?.inventoryDate).format("YYYY-MM-DD")}
                  </td>
                  <td>{statictics?.sector}</td>
                  <td>{statictics?.addressesForInventory}</td>
                  <td>{statictics?.scannedAddresses?.statisticValue}</td>
                  <td>{statictics?.printsForControl?.statisticValue}</td>
                  <td>{statictics?.printsAfterControl?.statisticValue}</td>
                  <td>{statictics?.inventoryResultPercent}%</td>
                </tr>
                <tr>
                  <td colSpan={3}>Godz. Start/Finish</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </table>
            ) : (
              ""
            )}
          </div>
        </div>
      </div>
    </>
  );
};
