import "./LocationPicker.scss";

export const LocationPicker = (props) => {
  const {
    startStopLocation,
    setActiveLocationItem,
    activeLocationItem,
    setPointA,
    setPointB,
    setGetLocationsMode,
  } = props;
  const overrides = startStopLocation.startEndOverrides;

  return (
    <div className="location-picker">
      <table>
        {startStopLocation && startStopLocation.defaultStartLocation && (
          <tr
            className={`${activeLocationItem === "default" ? "selected" : ""}`}
            onClick={() => {
              setActiveLocationItem("default");
              setPointA(null);
              setPointB(null);
              setGetLocationsMode(true);
            }}
          >
            <td>DEFAULT</td>
            <td
              className="circle"
              style={{
                backgroundColor: startStopLocation.defaultStartLocation.color,
              }}
            ></td>
            <td>
              {startStopLocation.defaultStartLocation.xCoordinateInMeters},{" "}
              {startStopLocation.defaultStartLocation.yCoordinateInMeters}
            </td>
            <td
              className="circle"
              style={{
                backgroundColor: startStopLocation.defaultEndLocation.color,
              }}
            ></td>
            <td>
              {startStopLocation.defaultEndLocation.xCoordinateInMeters},{" "}
              {startStopLocation.defaultEndLocation.yCoordinateInMeters}
            </td>
            <td></td>
          </tr>
        )}

        {overrides && overrides.length > 0 ? (
          overrides.map((override, index) => {
            return (
              <tr
                key={index}
                className={`${index === activeLocationItem ? "selected" : ""}`}
                onClick={() => {
                  setActiveLocationItem(index);
                  setPointA(null);
                  setPointB(null);
                  setGetLocationsMode(true);
                }}
              >
                <td>{override.temperatureRegime}</td>
                <td
                  className="circle"
                  style={{ backgroundColor: override.startLocation.color }}
                ></td>
                <td>
                  {override.startLocation.xCoordinateInMeters},{" "}
                  {override.startLocation.yCoordinateInMeters}
                </td>
                <td
                  className="circle"
                  style={{ backgroundColor: override.endLocation.color }}
                ></td>
                <td>
                  {override.endLocation.xCoordinateInMeters},{" "}
                  {override.endLocation.yCoordinateInMeters}
                </td>
              </tr>
            );
          })
        ) : (
          <tr>
            <td colSpan="4">Brak zdefiniowanych punktów</td>
          </tr>
        )}
      </table>
    </div>
  );
};
