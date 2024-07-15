import { useState } from "react";
import "./SplitModal.scss";
import { IoMdClose } from "react-icons/io";
import { IoIosAddCircle } from "react-icons/io";

export const SplitModal = (props) => {
  const [splitRows, setSplitRows] = useState([]);
  const { selected, setSplitElementModal } = props;

  const addEmptyRow = () => {
    const newSplitRows = [...splitRows];
    newSplitRows.unshift({ index: splitRows.length + 1, value: 0 });
    setSplitRows(newSplitRows);
  };

  const updateRow = (index, value) => {
    const newSplitRows = [...splitRows];
    newSplitRows[index].value = Number(value);
    setSplitRows(newSplitRows);
  };

  const sendToApi = () => {
    const data = { items: [] };

    selected.forEach((item) => {
      data.items.push({ id: item.uuid, rows: splitRows });
    });
  };

  return (
    <div className="split-modal">
      <div
        className="add-icon"
        onClick={() => {
          addEmptyRow();
        }}
      >
        <div style={{ height: "100%", display: "flex", flex: 1 }}>
          <IoIosAddCircle size={25} />
        </div>
      </div>
      <div
        className="split-modal-close"
        onClick={() => {
          setSplitElementModal(false);
        }}
      >
        <IoMdClose />
      </div>
      <div className="split-modal-content">
        <div>
          {splitRows && splitRows.length > 0
            ? splitRows.map((row, key) => {
                return (
                  <div className="item-row" key={key}>
                    <div style={{ marginRight: "10px" }}>{row.index}</div>
                    <div>
                      <input
                        key={Math.floor(Math.random() * 1001) + "-min"}
                        type="number"
                        defaultValue={row.value}
                        onBlur={(e) => {
                          updateRow(key, e.target.value);
                        }}
                      />
                      cm
                    </div>
                  </div>
                );
              })
            : ""}
        </div>
        <div style={{ marginTop: "10px", textAlign: "center" }}>
          Liczba zaznaczonych elementów: <strong>{selected.length}</strong>
        </div>
      </div>
      <div>
        <button
          onClick={() => {
            sendToApi();
          }}
        >
          Zapisz
        </button>
      </div>
    </div>
  );
};
