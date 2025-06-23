import React from "react";
import "./RightToolbar.scss";
import { BiMove, BiSave, BiSpreadsheet } from "react-icons/bi";
import { MdInput } from "react-icons/md";
import { TbRotate, TbRotate2 } from "react-icons/tb";
import { MdAddCircleOutline, MdZoomOutMap, MdHelp } from "react-icons/md";
import { FaBatteryHalf } from "react-icons/fa";
import { TbWall } from "react-icons/tb";
import { BiSelection } from "react-icons/bi";
import { useParams } from "react-router-dom";
import { SaveConfigToAPI } from "../models/SaveConfigToAPI";
import "react-tooltip/dist/react-tooltip.css";
import { Tooltip as ReactTooltip } from "react-tooltip";
import { SaveMapToAPI } from "../models/SaveMapToAPI";
import { FaMapPin } from "react-icons/fa";
import { AiFillDownCircle } from "react-icons/ai";
import { useState } from "react";
import { LocationPicker } from "./LocationPicker/LocationPicker";
import { TfiExport } from "react-icons/tfi";
import { FiBook } from "react-icons/fi";
import { BsBorderCenter } from "react-icons/bs";

export const RightToolbar = (props) => {
  const {
    showGrid,
    setShowGrid,
    setTransformControlsMode,
    transformControlsMode,
    sceneData,
    activeItem,
    rotate15degMode,
    setRotate15degMode,
    setAddItemModalOpen,
    scaleBackground,
    setMapDataLoaded,
    setMapLoading,
    setHelpModalActive,
    setScaleModal,
    settingPOK,
    startStopLocation,
    setGetLocationsMode,
    setActiveLocationItem,
    activeLocationItem,
    setPointA,
    setPointB,
    scLocationsMode,
    setScLocationsMode,
    scLocations,
    setActiveSCItemIndex,
    addingWallMode,
    setAddingWallMode,
    setShowExportModal,
    GetBackgroundData,
    addressingMode,
    setAddressingMode,
    centerMapToWalls,
    walls,
    batteryShowMode,
    setBatteryShowMode,
    setSettingNewPOK,
    settingNewPOK,
  } = props;

  let { shopId, zoneId } = useParams();

  const addItemMenuHandler = () => {
    setAddItemModalOpen(true);
  };

  const [showPointsTable, setShowPointsTable] = useState(false);
  const [showSCTable, setShowSCTable] = useState(false);

  return (
    <div className="top-menu-container">
      <div
        className={`item active }`}
        onClick={() => {
          centerMapToWalls(walls);
        }}
        id="center-icon"
      >
        <BsBorderCenter />
      </div>
      <div
        className={`item  ${showGrid ? "active" : "disabled"}`}
        onClick={() => setShowGrid(!showGrid)}
        id="grid-icon"
      >
        <BiSelection />
      </div>
      <div
        className={`item disabled`}
        onClick={() => GetBackgroundData()}
        id="map-icon"
      >
        <BiSpreadsheet />
      </div>
      <div
        className={`item ${addressingMode ? "active" : "disabled"}`}
        onClick={() => setAddressingMode((prev) => !prev)}
        id="addressing-icon"
      >
        <MdInput />
      </div>
      <div
        className={`item ${batteryShowMode ? "active" : "disabled"}`}
        onClick={() => setBatteryShowMode((prev) => !prev)}
        id="battery-icon"
      >
        <FaBatteryHalf />
      </div>
      <div
        className={`item ${settingPOK ? "active" : "disabled"}`}
        id="pok-icon"
      >
        <FaMapPin
          onClick={() => {
            setShowPointsTable(!showPointsTable);
          }}
        />
        {showPointsTable && (
          <div
            className="points-table"
            onMouseLeave={() => {
              setShowPointsTable(false);
            }}
          >
            <LocationPicker
              startStopLocation={startStopLocation}
              activeLocationItem={activeLocationItem}
              setActiveLocationItem={setActiveLocationItem}
              setPointA={setPointA}
              setPointB={setPointB}
              setGetLocationsMode={setGetLocationsMode}
            />
          </div>
        )}
      </div>

      <div
        className={`item ${settingNewPOK ? "active" : "disabled"}`}
        id="new-pok-icon"
      >
        <AiFillDownCircle
          onClick={() => {
            setSettingNewPOK(!settingNewPOK);
          }}
        />
      </div>
      <div
        className={`item ${scLocationsMode ? "active" : "disabled"}`}
        id="sc-icon"
        onClick={() => {
          setShowSCTable((prev) => !prev);
        }}
      >
        <>SC</>
        {showSCTable ? (
          <div className="points-table">
            <table>
              {scLocations.map((location, index) => (
                <tr
                  onClick={() => {
                    setActiveSCItemIndex(index);
                    setScLocationsMode(true);
                  }}
                >
                  <td style={{ whiteSpace: "nowrap" }}>
                    {location.displayName}
                  </td>
                  <td>x:{location.x * -1}</td>
                  <td>x:{location.y}</td>
                </tr>
              ))}
            </table>
          </div>
        ) : null}
      </div>

      <div
        className={`item ${addingWallMode ? "active" : "disabled"}`}
        id="walls-icon"
        onClick={() => {
          setAddingWallMode((prev) => !prev);
        }}
      >
        <TbWall />
      </div>

      <div
        className={`item separator ${
          scaleBackground === 1 ? "active" : "disabled"
        }`}
        onClick={() => {
          if (scaleBackground === 1) {
            setTransformControlsMode("scale");
            setScaleModal(true);
          }
        }}
        id="scale-map-icon"
      >
        <MdZoomOutMap />
      </div>
      <div
        className={`item ${
          transformControlsMode === "translate" ? "active" : "disabled"
        }`}
        onClick={() => setTransformControlsMode("translate")}
        id="move-icon"
      >
        <BiMove />
      </div>
      <div
        className={`item ${
          transformControlsMode === "rotate" ? "active" : "disabled"
        }`}
        onClick={() => setTransformControlsMode("rotate")}
        id="rotate-icon"
      >
        <TbRotate />
      </div>
      <div
        className={`item separator ${rotate15degMode ? "active" : "disabled"}`}
        onClick={() => setRotate15degMode(!rotate15degMode)}
        id="rotate-step-icon"
      >
        <TbRotate2 />
      </div>
      <div
        className={`item ${activeItem ? "active" : "disabled"} separator`}
        onClick={() => addItemMenuHandler()}
        id="add-icon"
      >
        <MdAddCircleOutline />
      </div>

      <div
        className={"item disabled"}
        id="export-icon"
        onClick={() => {
          setShowExportModal((prevState) => !prevState);
        }}
      >
        <TfiExport />
      </div>
      <div
        className={`item ${props.itemEdited ? "active" : "disabled"} separator`}
        onClick={() => {
          SaveConfigToAPI({
            shopId: shopId,
            sceneData: sceneData,
            setItemEdited: props.setItemEdited,
            setMapLoading: setMapLoading,
            zoneId: zoneId,
          });
          SaveMapToAPI(sceneData.children, shopId, scaleBackground, {
            setMapDataLoaded: setMapDataLoaded,
            setMapLoading: setMapLoading,
          });
        }}
        id="save-icon"
      >
        <BiSave />
      </div>
      <div
        className={`item ${activeItem ? "active" : "disabled"}`}
        onMouseEnter={() => {
          setHelpModalActive(true);
        }}
        onMouseLeave={() => {
          setHelpModalActive(false);
        }}
        id="add-icon"
      >
        <MdHelp />
      </div>
      <div
        className={`item disabled`}
        id="help-icon"
        onClick={() => {
          window.open(
            "https://docs.google.com/document/d/1M2Ru32p5ddA4ygxk1-GinkyfYlSBR_xIsTRImVdQd90"
          );
        }}
      >
        <FiBook />
      </div>
      <ReactTooltip
        anchorId="grid-icon"
        place="left"
        html="<b>Siatka</b><i> <br> Włącz/Wyłącz siatkę (1m x 1m).</i>"
      />
      <ReactTooltip
        anchorId="move-icon"
        place="left"
        html="<b>Przenieś element</b><i> <br> Jeśli włączony, możesz przenosić wybrane elementy.<br>
          Użyj <strong>← ↑ → ↓</strong> aby przenieść element o 1cm <br>
          Użyj <strong>← ↑ → ↓ + CTRL</strong> aby przenieść element o 10cm <br>
          Użyj <strong>← ↑ → ↓ + SHIFT</strong> aby przenieść element o 100cm</i>"
      />
      <ReactTooltip
        anchorId="rotate-icon"
        place="left"
        html="<b>Obróć element</b><i> <br> Jeśli włączony, możesz obracać wybrany element.<br>
          Jeżeli aktywowany tryb obrotu skokowego, obrót<br>
          następuje co 15° (ikona poniżej).</i>"
      />
      <ReactTooltip
        anchorId="rotate-step-icon"
        place="left"
        html="<b>Tryb obrotu skokowego</b><i> <br> Jeśli włączony, obrót następuje co 15°.<br> Jeżeli wyłączony obrót następuje co 1°.</i>"
      />
      <ReactTooltip
        anchorId="scale-icon"
        place="left"
        html="<b>Skalowanie</b><i> <br> Jeśli włączony, możesz skalować wybrany element.</i>"
      />
      <ReactTooltip
        anchorId="add-icon"
        place="left"
        html="<b>Dodaj Element</b><i> <br> Wybierz, jeżeli chcesz dodać<br>nowy element do planu.</i>"
      />
      <ReactTooltip
        anchorId="save-icon"
        place="left"
        html="<b>Zapisz</b><i> <br> Wybierz, jeżeli chcesz zapisać zmiany.<br>
          Możesz użyć także skrótu <strong>CTRL + S</strong> aby zapisać.</i>"
      />
      <ReactTooltip
        anchorId="scale-map-icon"
        place="left"
        html="<b>Skalowanie mapy</b><i> <br> Po wgraniu mapy, włącz tryb skalowania i dopasuj element do mapy.<br>
         Zapisz zmiany, aby skala mapy została zapisana..</i>"
      />
      <ReactTooltip
        anchorId="map-icon"
        place="left"
        html="<b>Włącz plan sklepu</b><i> <br> Wybierz, jeżeli chcesz wyświetlić plan sklepu.<br>
          Mapa wyświetli się w tle.</i>"
      />
      <ReactTooltip
        anchorId="help-icon"
        place="left"
        html="<b>Dokumentacja</b><i> <br> Przejdź do poradnika i dowiedz się<br>
        jak poprawnie korzystać z aplikacji.</i>"
      />
      <ReactTooltip
        anchorId="pok-icon"
        place="left"
        html="<b>Ustaw punkty na mapie</b><i> <br> Po aktywowaniu trybu kliknij dwa razy na mapie<br>
        Pierwsze kliknięcie <strong>PUNKT START</strong> drugie kliknięcie <strong>PUNKT STOP</strong>.</i>"
      />
      <ReactTooltip
        anchorId="sc-icon"
        place="left"
        html="<b>Ustaw punkty Service Counter</b><i> <br> Wybraniu działu kliknij raz na mapie<br>
        w miejscu w którym znajduje się wybrany dział.</i>"
      />
      <ReactTooltip
        anchorId="walls-icon"
        place="left"
        html="<b>Stwórz ściany na sklepie</b><i> <br> Po włączeniu trybu zacznij rysować ściany<br>
        Każde kolejne kliknięcie to kolejny punkt ściany.</i>"
      />
      <ReactTooltip
        anchorId="export-icon"
        place="left"
        html="<b>Eksportuj mapę</b><i> <br> Wybierz format (JPG/ PDF)<br>
        i pobierz plik na dysk komputera.</i>"
      />
      <ReactTooltip
        anchorId="addressing-icon"
        place="left"
        html="<b>Tryb adresowania</b><i> <br> Włącz ten tryb aby nadać<br>
        wybranym elementom adresy.</i>"
      />
      <ReactTooltip
        anchorId="center-icon"
        place="left"
        html="<b>Wyśrodkuj mapę</b><i> <br> Kliknij, aby wyśrodkować<br>
        i dopasować mapę do ekranu.</i>"
      />
      <ReactTooltip
        anchorId="new-pok-icon"
        place="left"
        html="<b>Ustaw nowy POK</b><i> <br> Wybierz, jeżeli chcesz ustawić nowy POK.<br>
        Kliknij na mapie w miejscu w którym znajduje się nowy POK.</i>"
      />
    </div>
  );
};
