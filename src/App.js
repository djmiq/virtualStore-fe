import React from "react";
import "./App.scss";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";

import {
  Plane,
  Select,
  TransformControls,
  MapControls,
  Grid,
  PerspectiveCamera,
} from "@react-three/drei";
import { useEffect, useRef, useState, Suspense, useMemo } from "react";
import { RightMenu } from "./components/RightMenu/RightMenu";
import { RightMenuOpener } from "./components/RightMenu/RightMenuOpener";
import { LeftMenuComponent } from "./components/LeftMenu/LeftMenuComponent";
import { LeftMenuOpener } from "./components/LeftMenu/LeftMenuOpener";
import { RightToolbar } from "./components/RightToolbar/RightToolbar";
import { AddNewItemModal } from "./components/Modal/AddNewItem/AddNewItemModal";
import axios from "axios";
import { API_URL2, CLOUD_PICKER_API } from "./env";
import { AddItemToCanvas } from "./components/models/AddItemToCanvas";
import { BottomSummaryBar } from "./components/BottomSummaryBar/BottomSummaryBar";
import { FilterModal } from "./components/Modal/FilterModal/FilterModal";
import { useParams, useLocation } from "react-router-dom";
import { ContextMenu } from "./components/ContextMenu/ContextMenu";
import {
  copyElementToLeft,
  copyElementToRight,
} from "./components/models/CopingElements";
import { deleteObject } from "./components/models/DeleteObject";
import { MoveElement } from "./components/models/MovingElements";
import { Aligment } from "./components/models/Aligment";
import { TopBar } from "./components/TopBar/TopBar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isNumber, trim, remove } from "lodash";
import { SaveConfigToAPI } from "./components/models/SaveConfigToAPI";
import { CopingGroupElements } from "./components/models/CopingGroupElements";
import { SetAddressModal } from "./components/Modal/SetAddressModal/SetAddressModal";
import { ChangeAddressModal } from "./components/Modal/ChangeAddressModal/ChangeAddressModal";
import { Switcher3D } from "./components/Switcher3D";
import { RotateElements } from "./components/Modal/RotateElements/RotateElements";
import { SaveMapToAPI } from "./components/models/SaveMapToAPI";
import { LoaderComponent } from "./components/Modal/Loader/LoaderComponent";
import { ScaleBackgroundModal } from "./components/Modal/ScaleBackgroundModal/ScaleBackgroundModal";
import { SplitModal } from "./components/Modal/SplitModal/SplitModal";
import { RightAdvancedMenu } from "./components/RightAdvancedMenu/RightAdvancedMenu";
import { HelpModal } from "./components/Modal/HelpModal/HelpModal";
import useExtraReportData from "./components/Hooks/useExtraReportData";
import GetClickedCoords from "./components/Camera/GetClickedCoords";
import Floor from "./components/Objects/Floor";
import POK from "./components/Objects/POK";
import { Label } from "./components/Objects/Label";
import { Wall } from "./components/Objects/Wall";
import { TravelingSalesman } from "./components/TravelingSalesman/TravelingSalesman";
import { SCLocations } from "./components/Objects/SCLocations";
import { AddWallComponent } from "./components/AddWallComponent";
import { PrinterButton } from "./components/PrinterButton";
import CameraController from "./components/Camera/CameraController";
import { InventoryModal } from "./components/Modal/InventoryModal/InventoryModal";
import ArrowMoveItems from "./components/models/ArrowMoveElements";
import { BatteryMenu } from "./components/BatteryMenu/BatteryMenu";
import ExportSelection from "./components/ExportSelection/ExportSelection";

// Funkcja pomocnicza do pobierania parametrów zapytania z URL
function useQuery() {
  return new URLSearchParams(useLocation().search);
}

function ThreeRefsProvider({ setThreeRefs }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    setThreeRefs({ gl, scene, camera });
  }, [gl, scene, camera, setThreeRefs]);
  return null;
}

// Główny komponent aplikacji
const App = ({ salesman }) => {
  // Definiowanie stanów komponentu
  const [rightMenuOpened, setRightMenuOpened] = useState(false); // Stan otwarcia prawego menu
  const [leftMenuOpened, setLeftMenuOpened] = useState(false); // Stan otwarcia lewego menu
  const [backgroundImage, setBackgroundImage] = useState(null); // Obraz tła
  const [backgroundWidth, setBackgroundWidth] = useState(500); // Szerokość tła
  const [backgroundHeight, setBackgroundHeight] = useState(500); // Wysokość tła
  const [selected, setSelected] = useState([]); // Wybrane elementy
  const [objectOnCanvas, setObjectOnCanvas] = useState([]); // Obiekty na kanwie
  const [addItemModalOpen, setAddItemModalOpen] = useState(false); // Stan otwarcia modala dodawania nowego elementu
  const [transformControlsMode, setTransformControlsMode] =
    useState("translate"); // Tryb kontroli transformacji obiektu
  const [rotate15degMode, setRotate15degMode] = useState(true); // Tryb obrotu o 15 stopni
  const [snapRotateNumber, setSnapRotateNumber] = useState(); // Liczba kroków obrotu
  const [mapDataLoaded, setMapDataLoaded] = useState(false); // Stan załadowania danych mapy
  const [showX, setShowX] = useState(true); // Pokazywanie osi X
  const [showY, setShowY] = useState(true); // Pokazywanie osi Y
  const [showZ, setShowZ] = useState(true); // Pokazywanie osi Z
  const active = selected[0]; // Aktywny wybrany element
  const canvasRef = useRef(); // Referencja do elementu Canvas
  const controlsRef = useRef(); // Referencja do elementu kontroli
  const [sceneData, setSceneData] = useState(); // Dane sceny
  const appRender = useRef(0); // Licznik renderów aplikacji
  const [itemEdited, setItemEdited] = useState(false); // Stan edycji elementu
  const [view2D, setView2D] = useState(true); // Tryb widoku 2D
  const [filterModal, setFilterModal] = useState(null); // Stan otwarcia modala filtra
  const [dataType, setDataType] = useState(null); // Typ danych
  const [contextMenu, setContextMenu] = useState({}); // Stan menu kontekstowego
  const [contextMenuAction, setContextMenuAction] = useState(); // Akcja menu kontekstowego
  const [shopName, setShopName] = useState(); // Nazwa sklepu
  const [step, setStep] = useState(1); // Krok przesunięcia elementów
  const [showGrid, setShowGrid] = useState(false); // Pokazywanie siatki
  const [showAddressModal, setShowAddressModal] = useState(false); // Stan otwarcia modala adresu
  const [defaultAddressModal, setDefaultAddressModal] = useState(); // Domyślny modal adresu
  const [changeAddressModal, setChangeAddressModal] = useState(false); // Stan otwarcia modala zmiany adresu
  const [splitElementModal, setSplitElementModal] = useState(false); // Stan otwarcia modala podziału elementu
  const [catalogueRows, setCatalogueRows] = useState(); // Wiersze katalogu
  const [copyElements, setCopyElements] = useState(); // Kopiowane elementy
  const [allObjects, setAllObjects] = useState(); // Wszystkie obiekty
  const [rotateElModal, setRotateElModal] = useState(); // Stan otwarcia modala obrotu elementów
  const [scaleBackgroundModal, setScaleBackgroundModal] = useState(false); // Stan otwarcia modala skalowania tła
  const [scaleBackground, setScaleBackground] = useState(1); // Skala tła
  const [scaleBackgroundMode] = useState(false); // Tryb skalowania tła
  const [zones] = useState([]); // Strefy
  const [mapLoading, setMapLoading] = useState(false); // Stan ładowania mapy
  const [advancedMenuActive, setAdvancedMenuActive] = useState(false); // Stan aktywności zaawansowanego menu
  const [helpModalActive, setHelpModalActive] = useState(false); // Stan otwarcia modala pomocy
  const [scaleModal, setScaleModal] = useState(false); // Stan otwarcia modala skalowania
  const [dataLoading, setDataLoading] = useState(false); // Stan ładowania danych
  const [mapSettingPosition, setMapSettingPosition] = useState(false); // Stan ustawiania pozycji mapy
  const [settingPOK] = useState(false); // Stan ustawiania POK
  const [POKposition, setPOKposition] = useState({x: 0, y: 0, z: 0}); // Pozycja POK
  const [centerMap, setCenterMap] = useState([0, 0]); // Centrum mapy
  const [floorDimensions, setFloorDimensions] = useState([1000, 1000]); // Wymiary podłogi
  const [settingCameraZoom, setSettingCameraZoom] = useState(false); // Stan ustawiania zoomu kamery
  const [arrayItemsToRemove, setArrayItemsToRemove] = useState([]); // Elementy do usunięcia
  const [arrayItemsToAdd, setArrayItemsToAdd] = useState([]); // Elementy do dodania
  const [walls, setWalls] = useState([]); // Ściany
  const [sectionColors, setSectionColors] = useState([]); // Kolory sekcji
  const [getLocationsMode, setGetLocationsMode] = useState(false); // Tryb pobierania lokalizacji
  const [startStopLocation, setStartStopLocation] = useState([]); // Lokalizacja start/stop
  const [pointA, setPointA] = useState(null); // Punkt A
  const [pointB, setPointB] = useState(null); // Punkt B
  const [activeLocationItem, setActiveLocationItem] = useState(null); // Aktywny element lokalizacji
  const [scLocationsMode, setScLocationsMode] = useState(false); // Tryb lokalizacji SC
  const [activeSCItemIndex, setActiveSCItemIndex] = useState(null); // Aktywny indeks elementu SC
  const [scLocations, setScLocations] = useState([]); // Lokalizacje SC
  const [addingWallMode, setAddingWallMode] = useState(false); // Tryb dodawania ściany
  const [centerAtElementAddress, setCenterAtElementAddress] = useState(""); // Adres elementu do wycentrowania
  const [cameraZoom, setCameraZoom] = useState(19); // Zoom kamery
  const [cameraRotation, setCameraRotation] = useState(0); // Obrót kamery
  const [showExportModal, setShowExportModal] = useState(false); // Stan otwarcia modala eksportu
  const [scalePointA, setScalePointA] = useState(null); // Punkt skalowania A
  const [scalePointB, setScalePointB] = useState(null); // Punkt skalowania B
  const [scaleDeclareDistance, setScaleDeclareDistance] = useState(null); // Deklarowana odległość skalowania
  const [copingQueue, setCopingQueue] = useState(1); // Kolejka kopiowania
  const [addressingMode, setAddressingMode] = useState(false); // Tryb adresowania
  const [addressModalMode, setAddressModalMode] = useState(""); //  setAddressModalMode
  const [history, setHistory] = useState([]); // Dodanie stanu do przechowywania historii zmian
  const [ocadoPickingPoints, setOcadoPickingPoints] = useState([]); // Pobieranie punktów pobierania Ocado
  const [pickingWalkId, setPickingWalkId] = useState(null); // Pobieranie Picking Wall id wędrówki
  const [statictics, setStatictics] = useState([]); // Pobieranie statystyk do InventoryModal
  const [batteryShowMode, setBatteryShowMode] = useState(false); // Tryb pokazywania stanu baterii
  const [batteryLoaded, setBatteryLoaded] = useState(false); // Stan załadowania baterii
  const [settingNewPOK, setSettingNewPOK] = useState(false); // Stan ustawiania nowego POK
  // Dodanie stanu do przechowywania pozycji myszy
  const mousePosition = useRef({ x: 0, y: 0 });
  const [threeRefs, setThreeRefs] = useState({});

  // Export selection states
  const [exportSelectionActive, setExportSelectionActive] = useState(false);
  const [exportSelectionArea, setExportSelectionArea] = useState(null);
  const [originalCameraPosition, setOriginalCameraPosition] = useState(null);
  const [originalCameraTarget, setOriginalCameraTarget] = useState(null);

  // Pobieranie parametrów zapytania z URL
  const query = useQuery();
  const shopIdQ = query.get("shopIdQ");
  const zoneIdQ = query.get("zoneIdQ");
  const reportIdQ = query.get("reportIdQ");
  const timingRefresh = query.get("timingRefresh");
  const inventoryModeQ = query.get("inventoryMode");
  let inventoryId = "";

  if (reportIdQ && reportIdQ.length > 0) {
    inventoryId = reportIdQ.split("|")[1];
  }

  const getBatteryStatus = () => {
    axios
      .get(API_URL2 + `/VirtualStore/Shop/${shopId}/${zoneId}/get-report/1.1.1`)
      .then((response) => {
        changeColorAndText(response.data);
        setBatteryLoaded(true);
      });
  };

  // Referencja do kamery
  const cameraRef = useRef();

  // Inkrementacja licznika renderów aplikacji
  appRender.current++;

  // Pobieranie parametrów z URL
  const { shopId, editMode, selectedId, reportId, zoneId, uids } = useParams();

  // Pobieranie dodatkowych danych raportu
  const { extraReportData, fontSize, setColorsAndTexts } = useExtraReportData(
    setDataLoading,
    reportId !== "0" ? reportId : dataType,
    sceneData
  );

  // Funkcja do zapisywania stanu do historii
  const saveStateToHistory = () => {
    setHistory([...history, sceneData]);
  };

  // Funkcja do obsługi cofania zmian
  const handleUndo = () => {
    if (history.length > 0) {
      const lastState = history[history.length - 1];
      setSceneData(lastState);
      setHistory(history.slice(0, -1));
    }
  };

  // Pobieranie statystyk do InventoryModal
  const getStatistics = () => {
    axios
      .post(CLOUD_PICKER_API + "/Inventory/InventoryDesktop/GetStatistics", {
        inventoryId: Number(inventoryId),
        shopId: Number(shopIdQ),
      })
      .then((response) => {
        setStatictics(response.data.statistics);
      });
  };

  // Funkcja do wklejania czerwonej kulki
  const handlePaste = (event) => {
    if (event.ctrlKey && event.key === "v") {
      const mouse = new THREE.Vector2();
      const raycaster = new THREE.Raycaster();

      // Przelicz współrzędne myszy na zakres od -1 do 1
      mouse.x = (mousePosition.current.x / window.innerWidth) * 2 - 1;
      mouse.y = -(mousePosition.current.y / window.innerHeight) * 2 + 1;

      // Ustaw raycaster
      raycaster.setFromCamera(mouse, cameraRef.current);

      // Sprawdź, czy promień przecina się z obiektami w scenie
      const intersects = raycaster.intersectObjects(sceneData.children, true);

      if (intersects.length > 0) {
        // Ustaw współrzędne przecięcia jako współrzędne kliknięcia w świecie
        const { point } = intersects[0];

        // Tworzenie czerwonej kulki
        const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
        const sphereMaterial = new THREE.MeshBasicMaterial({ color: 0xffc0cb });
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        sphere.position.copy(point);

        // Dodanie kulki do sceny
        sceneData.add(sphere);
        setSceneData({ ...sceneData });
      }
    }
  };

  // Funkcja do renderowania teksturowanej płaszczyzny (mapy z pdf na podłodze)
  function TexturedPlane() {
    const planeRef = useRef();
    const material = useMemo(() => {
      if (backgroundImage && backgroundImage.isTexture) {
        return new THREE.MeshBasicMaterial({
          map: backgroundImage, // Użycie tekstury z backgroundImage
          side: THREE.DoubleSide, // Ustawienie tekstury dwustronnej, jeśli potrzebne
        });
      } else {
        return new THREE.MeshBasicMaterial({ color: "white" }); // Fallback w przypadku braku tekstury
      }
    }, [backgroundImage]); // Użycie useMemo, aby optymalizować tworzenie materiału tylko przy zmianie tekstury

    if (backgroundImage && backgroundImage !== undefined) {
      return (
        <mesh
          ref={planeRef}
          position={[0, 0.01, 0]}
          uuid={"background-img-own"}
          scale={scaleBackground}
        >
          <Plane
            args={[backgroundWidth / 50, backgroundHeight / 50]}
            rotation={[-Math.PI / 2, 0, Math.PI]}
            material={material}
            onClick={(event) => {
              setMapSettingPosition(planeRef.current);
            }}
          />
        </mesh>
      );
    } else {
      return null;
    }
  }
  // Funkcja do zmiany adresu elementu
  const changeAddressOfElement = (data) => {
    // if data is array?
    const reversedData = data.map((item) => {
      item.x = item.x * -1;
      return item;
    });

    // Remove element selected
    let copyArray = objectOnCanvas;
    data.forEach((el) => {
      copyArray = _.remove(copyArray, (i) => {
        return i.props.uniqueId !== el.shapeUid;
      });
    });
    setObjectOnCanvas(copyArray);
    setSelected([]);
    toast("OK", { type: "success" });

    // Add Elements from array:
    reversedData.forEach((el) => {
      setTimeout(() => {
        AddItemToCanvas({
          setObjectOnCanvas,
          key: el.shapeUid,
          shapeUid: el.shapeUid,
          shapeId: el.shapeId,
          address: el.address,
          department: el.department,
          shape: el.objectName,
          color: el.color,
          position: [el.x / 100, el.z / 100, el.y / 100],
          allObjects: allObjects,
          editMode: editMode,
          rotation: el.rotation,
        });
      }, 200);
    });
  };

  // Funkcja do pobierania danych inwentaryzacyjnych
  const getDataInventory = (id) => {
    axios
      .get(
        API_URL2 + `/VirtualStore/Shop/${shopIdQ}/${zoneIdQ}/get-report/` + id
      )
      .then((response) => {
        changeColorAndText(response.data);
      });
  };

  // Funkcja do podziału elementów
  const splitElements = (element, slices) => {
    axios
      .post(
        API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/${element}/split`,
        {
          splitNumber: slices,
        }
      )
      .then((response) => {
        if (response.data.status.success) {
          const addElements = response.data;
          const reversedElements = addElements.map((item) => {
            item.x = item.x * -1;
            return item;
          });
          // Remove element selected
          let copyArray = objectOnCanvas;
          addElements.forEach((el) => {
            copyArray = _.remove(copyArray, (i) => {
              return i.props.uniqueId !== el.shapeUid;
            });
          });
          setObjectOnCanvas(copyArray);
          setSelected([]);
          toast("OK", { type: "success" });

          // Add Elements from array:
          reversedElements.forEach((el) => {
            setTimeout(() => {
              AddItemToCanvas({
                setObjectOnCanvas,
                key: el.shapeUid,
                shapeUid: el.shapeUid,
                shapeId: el.shapeId,
                address: el.address,
                department: el.department,
                shape: el.objectName,
                color: el.color,
                position: [el.x / 100, el.z / 100, el.y / 100],
                allObjects: allObjects,
                editMode: editMode,
                rotation: el.rotation,
              });
            }, 200);
          });
        } else {
          toast.error(response.data.status.message, { type: "error" });
        }
      });
  };

  // Funkcja do resetowania adresu elementu
  const resetElementAddress = (elements) => {
    let items = [];
    elements.forEach((item) => {
      items.push(item.uniqueId);
    });

    const body = {
      shapeUidList: items,
    };

    axios
      .post(
        API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/clear-addresses`,
        body
      )
      .then((response) => {
        if (response.data.status.success === false) {
          toast(response.data.status.message, { type: "error" });
        }
        const data = response.data;
        const reversedData = data.map((item) => {
          item.x = item.x * -1;
          return item;
        });

        // Remove element selected
        let copyArray = objectOnCanvas;
        data.forEach((el) => {
          copyArray = _.remove(copyArray, (i) => {
            return i.props.uniqueId !== el.shapeUid;
          });
        });
        setObjectOnCanvas(copyArray);
        setSelected([]);

        // Add Elements from array:
        reversedData.forEach((el) => {
          setTimeout(() => {
            AddItemToCanvas({
              setObjectOnCanvas,
              key: el.shapeUid,
              shapeUid: el.shapeUid,
              shapeId: el.shapeId,
              address: el.address,
              department: el.department,
              shape: el.objectName,
              color: el.color,
              position: [el.x / 100, el.z / 100, el.y / 100],
              allObjects: allObjects,
              editMode: editMode,
              rotation: el.rotation,
            });
          }, 200);
        });
      });
  };

  // Funkcja do pobierania katalogu
  const getCatalogueRows = () => {
    axios.get(API_URL2 + "/VirtualStore/Catalogue").then((response) => {
      if (response.status === 200) {
        const data = response.data;
        setCatalogueRows(data);

        let allObjects2 = {};
        data.forEach((item) => {
          if (editMode === "2") {
            allObjects2[item.name] = new THREE.BoxGeometry(
              item.width / 100,
              item.height / 100,
              item.depth / 100
            );
          } else {
            allObjects2[item.name] = new THREE.BoxGeometry(
              item.width / 100 - 0.1,
              item.height / 100,
              item.depth / 100 - 0.1
            );
          }
        });
        setAllObjects(allObjects2);
      } else {
        toast(response.data.status.message, { type: "error" });
      }
    });
  };

  // Funkcja do pobierania obiektów mapy
  const getMapObjects = () => {
    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let maxY = 0;
    let color;

    axios
      .get(API_URL2 + `/VirtualStore/Shop/${shopId || shopIdQ}`)
      .then((response) => {
        setShopName(response.data.shopName);
      });

    if (uids === undefined || uids === "0") {
      if (!mapDataLoaded) {
        axios
          .get(
            API_URL2 +
              `/VirtualStore/${shopId || shopIdQ}/${zoneId || zoneIdQ}/Shapes`
          )
          .then((response) => {
            const data = response.data;
            const reversedData = data.map((item) => {
              item.x = item.x * -1;
              return item;
            });

            if (response.status === 200) {
              if (data.length > 0) {
                reversedData.forEach((item, key) => {
                  if (minX) {
                    minX = Math.min(Number(minX), Number(item.x));
                  } else {
                    minX = item.x;
                  }

                  if (maxX) {
                    maxX = Math.max(Number(maxX), Number(item.x));
                  } else {
                    maxX = item.x;
                  }

                  if (minY) {
                    minY = Math.min(Number(minY), Number(item.y));
                  } else {
                    minY = item.y;
                  }

                  if (maxY) {
                    maxY = Math.max(Number(maxY), Number(item.y));
                  } else {
                    maxY = item.y;
                  }

                  if (Number(selectedId) === item.uniqueId) {
                    color = "#000000";
                  } else {
                    const colorObject = sectionColors.find((el) => {
                      return el.sectionId === item.sectionId;
                    });
                    if (colorObject && colorObject.sectionColor) {
                      color = colorObject.sectionColor;
                    } else {
                      color = "#FFFFFF";
                    }
                  }

                  if (editMode === "4") {
                    color = "#FFFFFF";
                  }

                  AddItemToCanvas({
                    setObjectOnCanvas,
                    key: item.shapeUid,
                    shapeUid: item.shapeUid,
                    shapeId: item.shapeId,
                    address: item.address,
                    department: item.department,
                    shape: item.objectName,
                    color: color,
                    position: [item.x / 100, (item.height / 100 / 2), item.y / 100],
                    allObjects: allObjects,
                    editMode: editMode,
                    rotation: item.rotation,
                    duplicate: item.duplicate,
                  });

                  if (key === data.length - 1) {
                    setMapDataLoaded(true);
                  }
                });
              } else {
                setMapDataLoaded(true);
              }
            } else {
              toast(response.data.status.message);
            }
          });
      }
    } else {
      const body = {
        shapeUidList: [],
      };
      if (uids?.includes(",")) {
        uids.split(",").forEach((uid) => {
          body.shapeUidList.push(uid);
        });
      } else {
        body.shapeUidList.push(uids);
      }

      axios
        .post(
          API_URL2 +
            `/VirtualStore/${shopId || shopIdQ}/${
              zoneId || zoneIdQ
            }/Shapes/uid-filter`,
          body
        )
        .then((response) => {
          const data = response.data;
          const reversedData = data.map((item) => {
            item.x = item.x * -1;
            return item;
          });

          if (response.status === 200) {
            if (data.length > 0) {
              reversedData.forEach((item, key) => {
                if (minX) {
                  minX = Math.min(Number(minX), Number(item.x));
                } else {
                  minX = item.x;
                }

                if (maxX) {
                  maxX = Math.max(Number(maxX), Number(item.x));
                } else {
                  maxX = item.x;
                }

                if (minY) {
                  minY = Math.min(Number(minY), Number(item.y));
                } else {
                  minY = item.y;
                }

                if (maxY) {
                  maxY = Math.max(Number(maxY), Number(item.y));
                } else {
                  maxY = item.y;
                }

                const width = maxX - minX + 100; // szerokość w jednostkach
                const height = maxY - minY + 100; // wysokość w jednostkach

                centerMapToShapes(minX, maxX, minY, maxY);

                if (width > height) {
                  setCameraRotation(0);
                } else {
                  setCameraRotation(1);
                }
                // setFloorDimensions([width / 100, height / 100]);

                let selected;
                let selectedIdArray;
                if (selectedId.includes(",")) {
                  selectedIdArray = selectedId.split(",");
                } else {
                  selectedIdArray = [selectedId];
                }
                const itemString = item.shapeUid?.toString();
                if (selectedIdArray.includes(itemString)) {
                  color = "#000000";
                  selected = true;
                } else {
                  selected = false;
                  const colorObject = sectionColors.find((el) => {
                    return el.sectionId === item.sectionId;
                  });
                  if (colorObject && colorObject.sectionColor) {
                    color = colorObject.sectionColor;
                  } else {
                    color = "#FFFFFF";
                  }
                }

                AddItemToCanvas({
                  setObjectOnCanvas,
                  key: item.shapeUid,
                  shapeUid: item.shapeUid,
                  shapeId: item.shapeId,
                  address: item.address,
                  department: item.department,
                  shape: item.objectName,
                  color: color,
                  position: [item.x / 100, (item.z / 100) + (item.height / 100 / 2), item.y / 100],
                  allObjects: allObjects,
                  editMode: editMode,
                  rotation: item.rotation,
                  duplicate: item.duplicate,
                  selected: selected,
                });

                if (key === data.length - 1) {
                  setMapDataLoaded(true);
                }
              });
            } else {
              setMapDataLoaded(true);
            }
          } else {
            toast(response.data.status.message);
          }
        });
    }
  };

  // Funkcja testowa do pobierania danych ze sceny
  const Test = (scene) => {
    const state = useThree((state) => state.scene);
    const { camera } = useThree();
    if (selected.length === 0 && state.children) {
      state.children.forEach((el) => {
        if (el.type === "Group") {
          let groupItems = el.children;
          groupItems.forEach((mesh) => {
            if (mesh.material && mesh.material.wireframe) {
              mesh.material.wireframe = false;
            }
          });
        } else if (
          el.type === "Mesh" &&
          el.uuid === "floor" &&
          !settingCameraZoom
        ) {
          const box = new THREE.Box3().setFromObject(el);
          const center = box.getCenter(new THREE.Vector3());
          const distance = box.getSize(new THREE.Vector3()).length();

          camera.position.copy(center);
          camera.position.y += distance;
          camera.lookAt(center);
          // Aktualizuj rendering
          camera.updateProjectionMatrix();

          setTimeout(() => {
            setSettingCameraZoom(true);
          }, 1000);
        }
      });
    }

    setSceneData(state);
    scene = state;
  };

  // Efekt uruchamiany po zamontowaniu komponentu
  useEffect(() => {
    getCatalogueRows();

    const handleMouseMove = (event) => {
      mousePosition.current = { x: event.clientX, y: event.clientY };
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Efekt uruchamiany po zmianie wierszy katalogu lub kolorów sekcji
  useEffect(() => {
    if (
      catalogueRows &&
      catalogueRows.length > 0 &&
      sectionColors &&
      sectionColors.length > 0
    ) {
      getMapObjects();
    }
  }, [catalogueRows, sectionColors]);

  // Efekt uruchamiany po zmianie trybu kontroli transformacji
  useEffect(() => {
    if (transformControlsMode === "translate") {
      setShowX(true);
      setShowY(true);
      setShowZ(true);
    }
    if (transformControlsMode === "rotate") {
      setShowX(false);
      setShowY(true);
      setShowZ(false);
    }
    if (transformControlsMode === "scale") {
      setShowX(false);
      setShowY(false);
      setShowZ(false);
    }
  }, [transformControlsMode]);

  // Efekt uruchamiany po zmianie obrazu tła lub wybranych elementów
  useEffect(() => {
    if (backgroundImage) {
      const image = document.createElement("img");
      image.src = backgroundImage;
      image.onload = function () {
        setBackgroundWidth(image.width);
        setBackgroundHeight(image.height);
      };
    }
  }, [backgroundImage, selected]);

  // Efekt uruchamiany po zmianie parametrów zapytania lub załadowaniu danych mapy
  useEffect(() => {
    if (mapDataLoaded) {
      if (timingRefresh && reportIdQ) {
        getDataInventory(reportIdQ);

        // clear all intervals
        for (var i = 1; i < 99999; i++) {
          window.clearInterval(i);
        }

        setInterval(() => {
          getDataInventory(reportIdQ);
          getStatistics();
          toast("Dane zostały zaktualizowane", {
            type: "success",
            autoClose: 1000,
          });
        }, parseInt(timingRefresh) * 1000);
      } else if (reportIdQ) {
        getDataInventory(reportIdQ);
      }
    }
  }, [timingRefresh, reportIdQ, mapDataLoaded]);

  // Efekt uruchamiany po zmianie obrazu tła lub skali tła
  useEffect(() => {
    if (backgroundImage) {
      SaveMapToAPI(sceneData.children, shopId, scaleBackground, {
        setMapDataLoaded: setMapDataLoaded,
        setMapLoading: setMapLoading,
      });
    }
  }, [backgroundImage, scaleBackground]);

  // Warunek sprawdzający, czy element został edytowany
  if (itemEdited === true) {
    window.onbeforeunload = (event) => {
      event.preventDefault();
      return (event.returnValue = "Nie zapisałeś zmian! Czy chcesz wyjść?");
    };
  } else {
    window.onbeforeunload = null;
  }

  // Funkcja do pobierania danych tła
  const GetBackgroundData = () => {
    setMapDataLoaded(false);
    axios
      .get(API_URL2 + `/VirtualStore/Shop/${shopId}/image`)
      .then((response) => {
        const base64Image = response.data.image;
        const img = new Image();
        img.src = `data:image/jpeg;base64,${base64Image}`;

        img.onload = () => {
          // Po załadowaniu obrazka, tworzymy teksturę
          const texture = new THREE.Texture(img);
          texture.needsUpdate = true;

          // Ustawiamy szerokość i wysokość obrazu dopiero po jego załadowaniu
          const width = img.width;
          const height = img.height;

          setBackgroundWidth(width);
          setBackgroundHeight(height);

          // Ustawiamy teksturę w state i skalę tła
          setBackgroundImage(texture);
          setScaleBackground(response.data.scale);

          setTimeout(() => {
            setMapDataLoaded(true);
          }, 1500);
        };
      });
  };

  // Funkcja do obsługi zaznaczenia elementu
  const setSelectedHandle = (event) => {
    if (
      editMode === "4" ||
      editMode === "3" ||
      editMode === "2" ||
      editMode === "1" ||
      editMode === "0" ||
      inventoryModeQ === "true"
    ) {
      // Usuwamy wireframe z poprzednio zaznaczonych elementów
      selected.forEach((item) => {
        if (item.material) {
          item.material.wireframe = false;
        }
      });

      let copySelected = [];
      let uuidSelected = [];
      if (event.length > 0) {
        event.forEach((item) => {
          if (
            item.geometry.parameters &&
            isNumber(item.uniqueId) &&
            item.visible
          ) {
            if (item.material) {
              item.material.wireframe = true;
            }
            copySelected.push(item);
            uuidSelected.push(item.uniqueId);
          }
        });
      } else if (event.length === 0 && mapDataLoaded && editMode === "2") {
        copySelected = [];
        SaveConfigToAPI({
          shopId: shopId,
          sceneData: sceneData,
          setMapLoading: setMapLoading,
          zoneId: zoneId,
          notification: false,
          shopIdQ: shopIdQ,
          zoneIdQ: zoneIdQ,
        });
      }

      if (event.length === 1 && selected.length === 0) {
        if (
          event[0].parent &&
          event[0].parent.type === "Mesh" &&
          isNumber(event[0].parent.uuid) &&
          event[0].geometry.type !== "PlaneGeometry" &&
          event[0].visible &&
          event[0].parent.visible
        ) {
          if (event[0].parent.material && event[0].parent.visible) {
            event[0].parent.material.wireframe = true;
          }
          copySelected = [event[0].parent];
          if (inventoryModeQ !== "true") {
            setShowAddressModal(true);
            setDefaultAddressModal(event[0].parent.address);
          } else {
            setShowAddressModal(false);
          }
        }
      }
      setSelected(copySelected);
    }
  };

  // Warunek sprawdzający, czy aktywny element jest w trybie obrotu i czy tryb obrotu o 15 stopni jest włączony
  if (active && transformControlsMode === "rotate" && rotate15degMode) {
    const roundedY = Math.round(THREE.MathUtils.radToDeg(active.rotation._y));
    active.rotation._y = THREE.MathUtils.degToRad(roundedY);
  }

  // Efekt uruchamiany po zmianie trybu obrotu o 15 stopni
  useEffect(() => {
    if (rotate15degMode) {
      setSnapRotateNumber(15);
    } else {
      setSnapRotateNumber(1);
    }
  }, [rotate15degMode]);

  // Efekt uruchamiany po zmianie typu danych
  useEffect(() => {
    if (dataType !== null) {
      setColorsAndTexts(sceneData, extraReportData, fontSize);
    }
  }, [dataType]);

  // Efekt uruchamiany po zmianie danych sceny lub dodatkowych danych raportu
  useEffect(() => {
    if (sceneData && extraReportData && extraReportData.length > 0) {
      setColorsAndTexts(sceneData, extraReportData, fontSize);
    }
  }, [sceneData, extraReportData]);

  // Efekt uruchamiany po zamontowaniu komponentu
  useEffect(() => {
    document.addEventListener("click", (e) => {
      if (e.type === "click") {
        if (e.target.tagName === "CANVAS") {
          setContextMenu({ show: false });
          setShowAddressModal(false);
        }
      }
    });

    // Pobierz ściany
    axios
      .get(
        API_URL2 +
          `/VirtualStore/Shop/${shopId || shopIdQ}/${zoneId || zoneIdQ}/walls`
      )
      .then((response) => {
        setWalls(response.data);
        centerMapToWalls(response.data);
      });

    // Pobierz kolory sekcji
    axios
      .get(
        API_URL2 +
          `/VirtualStore/${shopId || shopIdQ}/${
            zoneId || zoneIdQ
          }/get-sections-info`
      )
      .then((response) => {
        setSectionColors(response.data);
      });

    // Pobierz Start Stop Location
    axios
      .get(
        API_URL2 +
          `/VirtualStore/Shop/${shopId || shopIdQ}/${
            zoneId || shopIdQ
          }/start-stop-location`
      )
      .then((response) => {
        setStartStopLocation(response.data);
      });

    axios
      .get(API_URL2 + `/VirtualStore/${shopId || shopIdQ}/sc`)
      .then((response) => {
        setScLocations(response.data);
      });
  }, []);

  // Efekt uruchamiany po zmianie lokalizacji SC
  useEffect(() => {
    if (scLocations && scLocations.length > 0) {
      axios
        .post(API_URL2 + `/VirtualStore/${shopId || shopIdQ}/sc`, scLocations)
        .then((response) => {
          // console.log(response);
        });
    }
  }, [scLocations]);

  useEffect(() => {
    if (editMode === "4") {
      setBatteryShowMode(true);
    }
  }, [editMode]);

  // Efekt uruchamiany po zmianie akcji menu kontekstowego
  useEffect(() => {
    if (contextMenuAction === "copyToLeft") {
      copyElementToLeft(...selected, {
        shopId: shopId,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        sceneData: sceneData,
        step: step,
        allObjects: allObjects,
        zoneId: zoneId,
        copingQueue: copingQueue,
        setCopingQueue: setCopingQueue,
        setDataLoading: setDataLoading,
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction === "copyToRight") {
      copyElementToRight(...selected, {
        shopId: shopId,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        sceneData: sceneData,
        step: step,
        allObjects: allObjects,
        zoneId: zoneId,
        copingQueue: copingQueue,
        setCopingQueue: setCopingQueue,
        setDataLoading: setDataLoading,
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction === "deleteItem") {
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        zoneId: zoneId,
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction && contextMenuAction.type === "moveToLeft") {
      MoveElement(selected, "left", contextMenuAction.value);
      setContextMenuAction(null);
    }

    if (contextMenuAction && contextMenuAction.type === "moveToRight") {
      MoveElement(selected, "right", contextMenuAction.value);
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToEdges") {
      Aligment(selected, "edges");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToTop") {
      Aligment(selected, "top");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToBottom") {
      Aligment(selected, "bottom");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToLeft") {
      Aligment(selected, "left");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "alignToRight") {
      Aligment(selected, "right");
      setContextMenuAction(null);
    }

    if (contextMenuAction === "changeAlley") {
      setChangeAddressModal(true);
      setAddressModalMode("alley");
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }

    if (contextMenuAction === "changeSide") {
      setChangeAddressModal(true);
      setAddressModalMode("side");
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }

    if (contextMenuAction === "rotateElements") {
      setRotateElModal(selected);
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }

    if (contextMenuAction === "splitElements") {
      setSplitElementModal(true);
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }

    if (contextMenuAction && contextMenuAction.type === "splitByDimensions") {
      // Podział elementu według wymiarów (pięter)
      if (selected.length === 1) {
        const element = selected[0];
        const floors = contextMenuAction.value;
        
        // Znajdź odpowiedni element z objectOnCanvas na podstawie uniqueId
        const canvasElement = objectOnCanvas.find(item => item.props.uniqueId === element.uuid);
        
        if (!canvasElement) {
          toast.error("Nie można znaleźć elementu w canvas", { type: "error" });
          setContextMenuAction(null);
          setContextMenu({ show: false });
          return;
        }
        
        // Debugowanie - sprawdź strukturę elementu
        console.log("Element structure:", element);
        console.log("Canvas element:", canvasElement);
        console.log("Element geometry:", element.geometry);
        console.log("Element geometry.parameters:", element.geometry?.parameters);
        
        // Sprawdź czy element ma geometry.parameters
        if (!element.geometry || !element.geometry.parameters) {
          toast.error("Element nie ma wymaganych właściwości geometrii", { type: "error" });
          setContextMenuAction(null);
          setContextMenu({ show: false });
          return;
        }
        
        // Sprawdź czy element ma właściwość height
        if (!element.geometry.parameters.height) {
          toast.error("Element nie ma właściwości wysokości", { type: "error" });
          setContextMenuAction(null);
          setContextMenu({ show: false });
          return;
        }
        
        // Bezpieczne pobranie wysokości
        const elementHeight = element.geometry.parameters.height || 1; // Domyślna wysokość 1
        const dividedHeight = elementHeight / floors; // Podziel wysokość przez liczbę pięter
        const gapBetweenFloors = 0; // Usunięto odstępy między piętrami
        
        // Funkcja generująca losowy kolor
        const getRandomColor = () => {
          const colors = [
            '#FF6B6B', // czerwony
            '#4ECDC4', // turkusowy
            '#45B7D1', // niebieski
            '#96CEB4', // zielony
            '#FFEAA7', // żółty
            '#DDA0DD', // fioletowy
            '#FFB347', // pomarańczowy
            '#98D8C8', // miętowy
            '#F7DC6F', // złoty
            '#BB8FCE'  // lawendowy
          ];
          return colors[Math.floor(Math.random() * colors.length)];
        };
        
        // Usuń oryginalny element z mapy
        const filteredArray = objectOnCanvas.filter(item => item.props.uniqueId !== element.uuid);
        setObjectOnCanvas(filteredArray);
        setSelected([]);
        
        // Oblicz pozycję startową - element może być częściowo pod podłogą
        const baseY = element.position.y - (elementHeight / 2);
        const width = element.geometry.parameters.width; // Usunięto powiększenie o 10cm
        const depth = element.geometry.parameters.depth;
        
        // Dodaj nowe elementy (piętra) jeden na drugim
        for (let i = 0; i < floors; i++) {
          setTimeout(() => {
            const newGeometry = new THREE.BoxGeometry(width, dividedHeight, depth);
            // Każde piętro: środek = baseY + (i + 0.5) * dividedHeight (bez odstępów)
            const centerY = baseY + (i + 0.5) * dividedHeight;
            AddItemToCanvas({
              setObjectOnCanvas,
              key: `${element.uuid}_floor_${i}`,
              shapeUid: `${element.uuid}_floor_${i}`,
              uniqueId: `${element.uuid}_floor_${i}`,
              shapeId: canvasElement.props.shapeId,
              address: canvasElement.props.address || `${element.uuid} - Piętro ${i + 1}`,
              department: canvasElement.props.department,
              shape: canvasElement.props.shape, // Użyj shape z canvas element
              color: getRandomColor(), // Losowy kolor dla każdego piętra
              position: [
                element.position.x,
                centerY,
                element.position.z
              ],
              geometry: newGeometry,
              allObjects: allObjects,
              editMode: editMode,
              rotation: element.rotation.y,
              // Dodaj brakujące właściwości
              sectionId: canvasElement.props.sectionId,
              sectionColors: sectionColors,
              duplicate: canvasElement.props.duplicate,
              selected: false,
              addressOnly: canvasElement.props.addressOnly,
              attributes: canvasElement.props.attributes,
              showAllSides: true, // Wyświetl teksty na wszystkich stronach
              floorIndex: i, // Indeks piętra dla animacji
              totalFloors: floors, // Całkowita liczba pięter
            });
          }, i * 100); // Opóźnienie między dodawaniem pięter
        }
        
        toast(`Element podzielony na ${floors} pięter`, { type: "success" });
      }
      setContextMenuAction(null);
      setContextMenu({ show: false });
    }

    if (contextMenuAction === "reloadCatalogue") {
      getCatalogueRows();
      setContextMenuAction(null);
    }

    if (contextMenuAction === "clearAddresses") {
      resetElementAddress(selected);
      setContextMenuAction(null);
    }
  }, [contextMenuAction]);

  // Dodanie nasłuchiwania na zmianę rozmiaru okna
  window.addEventListener("resize", onWindowResize, false);

  // Funkcja do obsługi zmiany rozmiaru okna
  function onWindowResize() {
    const appContainer = document.querySelector(".App");
    appContainer.style.width = window.innerWidth + "px";
    appContainer.style.height = window.innerHeight + "px";
  }

  // Dodanie nasłuchiwania na naciśnięcie klawisza
  document.onkeydown = checkKey;
  function checkKey(e) {
    // COPY ELEMENTS:
    if (e.keyCode === 67) {
      if (e.ctrlKey) {
        setCopyElements(selected);
      }
    }

    // PASTE ELEMENTS:
    if (e.keyCode === 86) {
      if (e.ctrlKey) {
        CopingGroupElements(copyElements, {
          shopId: shopId,
          setObjectOnCanvas: setObjectOnCanvas,
          allObjects: allObjects,
          zoneId: zoneId,
          setDataLoading: setDataLoading,
        });
      }
    }

    // SAVE OBJECTS:
    if (e.keyCode === 83) {
      e.preventDefault();
      if (e.ctrlKey) {
        SaveConfigToAPI({
          shopId: shopId,
          sceneData: sceneData,
          setItemEdited: setItemEdited,
          setMapDataLoaded: setMapDataLoaded,
          zoneId: zoneId,
          notification: false,
        });
        SaveMapToAPI(sceneData.children, shopId, scaleBackground, {
          setMapDataLoaded: setMapDataLoaded,
          setMapLoading: setMapLoading,
        });
      }
    }

    // BACK ELEMENTS ON CTRL + Z:
    if (e.keyCode === 90) {
      if (e.ctrlKey) {
        handleUndo();
      }
    }

    // DELETE OBJECTS
    if (e.keyCode === 46) {
      saveStateToHistory();
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        zoneId: zoneId,
      });
    }

    // ALT + S: Zapis pozycji kamery
    if (e.keyCode === 83 && e.altKey) {
      let camera = controlsRef.current.object;
      const body = {
        shopId: shopId,
        cameraSettings: {
          position: camera.position,
          rotation: camera.rotation,
          zoom: camera.zoom,
        },
      };
      // axios.post(API_URL + "/VirtualStore/postElements", body);
    }
  }

  // Obsługa zdarzeń klawiatury
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && event.key === "z") {
        handleUndo();
      }
      if (event.ctrlKey && event.key === "v") {
        // handlePaste(event);
      }
      // Cancel export selection with Escape key
      if (event.key === "Escape" && exportSelectionActive) {
        setShowExportModal(false);
        setExportSelectionActive(false);
        setExportSelectionArea(null);
        resetCameraPosition();
        document.body.style.cursor = "default";
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [history, sceneData, exportSelectionActive]);

  // Efekt uruchamiany po zmianie wybranych elementów
  useEffect(() => {
    if (selected.length > 0 && editMode !== "0") {
      setAdvancedMenuActive(true);
    } else {
      setAdvancedMenuActive(false);
    }

    if (selected && selected.length > 0) {
      selected.forEach((item) => {
        item.material.wireframe = true;
      });
    }

    if (selected && selected.length === 0 && mapDataLoaded) {
      objectOnCanvas.forEach((item) => {
        if (item.material) {
          item.material.wireframe = false;
        }
      });
      SaveConfigToAPI({
        shopId: shopId,
        sceneData: sceneData,
        setMapLoading: setMapLoading,
        zoneId: zoneId,
        notification: false,
        shopIdQ: shopIdQ,
        zoneIdQ: zoneIdQ,
      });
    }
  }, [selected]);

  // Efekt uruchamiany po zmianie pozycji POK
  useEffect(() => {
    if (settingPOK) {
      const body = {
        pokX: POKposition ? Number(POKposition[0]).toFixed(0) : 0,
        pokY: POKposition ? Number(POKposition[1]).toFixed(0) : 0,
        shopId: shopId,
      };
      // axios.post(API_URL + "/VirtualStore/postPok", body).then((response) => {
      //   if (response.data.success) {
      //     setPOKposition([
      //       Number(POKposition[0]).toFixed(0),
      //       Number(POKposition[1]).toFixed(0),
      //     ]);
      //   }
      // });
    }
  }, [POKposition]);

  useEffect(() => {
      axios.get(API_URL2 + `/VirtualStore/${shopId}/POK`)
        .then((response) => {
          console.log('response', response)
          setPOKposition({x: response.data[0].x/100*-1, y:0, z: response.data[0].y/100})
          setSettingNewPOK(false);
        })
        .catch((error) => {
        console.log(error);
      });
    
  }, []);

  // Funkcja do zapisywania skali
  const saveScale = () => {
    if (scalePointA && scalePointB && scaleDeclareDistance) {
      const distanceAtoB = Math.sqrt(
        Math.pow(scalePointA.x - scalePointB.x, 2) +
          Math.pow(scalePointA.z - scalePointB.z, 2)
      );

      const scale = Number(scaleDeclareDistance) / Number(distanceAtoB) / 100;

      let data = new FormData();
      data.append("Scale", scale); // Dodanie skali jako wartość

      const headers = {
        accept: "text/plain",
      };

      setMapLoading(true);
      axios
        .post(API_URL2 + `/VirtualStore/Shop/${shopId}/pdfImage`, data, {
          responseType: "blob",
          headers,
        })
        .then((response) => {
          setScalePointA(null);
          setScalePointB(null);
          setScaleDeclareDistance(null);
          setScaleModal(false);
          setScaleBackground(scale);

          setTimeout(() => {
            setMapLoading(false);
          }, 500);
        })
        .catch((error) => {
          console.error("Error uploading file:", error);
          setMapLoading(false); // Zatrzymanie loadera w przypadku błędu
        });
    }
  };

  // Funkcja do centrowania mapy
  const centerMapToWalls = (walls) => {
    // get minx and maxx form walls
    let minX;
    let maxX;
    let minY;
    let maxY;

    if (walls && walls.length > 0) {
      walls.forEach((item) => {
        if (minX) {
          minX = Math.min(Number(minX), Number(item.x));
        } else {
          minX = item.x;
        }

        if (maxX) {
          maxX = Math.max(Number(maxX), Number(item.x));
        } else {
          maxX = item.x;
        }

        if (minY) {
          minY = Math.min(Number(minY), Number(item.y));
        } else {
          minY = item.y;
        }

        if (maxY) {
          maxY = Math.max(Number(maxY), Number(item.y));
        } else {
          maxY = item.y;
        }
      });

      let pointX = (minX + maxX) / 2 / 100;
      let pointY = (minY + maxY) / 2 / 100;
      setCenterMap([pointX * -1, pointY]);
      const width = maxX - minX + 100;
      const height = maxY - minY + 100;
      setFloorDimensions([width / 100, height / 100]);

      // Calculate zoom to window width and move camera to cameraZoom
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const aspect = windowWidth / windowHeight;
      const widthAspect = width / height;
      let zoom = 0;
      if (widthAspect > aspect) {
        zoom = width / 75;
      } else {
        zoom = height / 75;
      }
      setCameraZoom(Number(Number(zoom).toFixed(0)));
    } else {
      setCenterMap([0, 0]);
      setFloorDimensions([1000, 1000]);
      setCameraZoom(Number(50));
    }
  };

  // Funkcja do centrowania mapy
  const centerMapToShapes = (minX, maxX, minY, maxY) => {
    let pointX = (minX + maxX) / 2 / 100;
    let pointY = (minY + maxY) / 2 / 100;
    setCenterMap([pointX, pointY]);
    const width = maxX - minX + 100;
    const height = maxY - minY + 100;
    setFloorDimensions([width / 100, height / 100]);

    // Calculate zoom to window width and move camera to cameraZoom
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const aspect = windowWidth / windowHeight;
    const widthAspect = width / height;
    let zoom = 0;
    if (widthAspect > aspect) {
      zoom = width / 95;
    } else {
      zoom = height / 95;
    }
    setCameraZoom(Number(Number(zoom).toFixed(0)));
  };

  // Aktualizowanie pozycji kamery i kontrolera, gdy zmienia się `centerMap` lub `cameraZoom`
  useEffect(() => {
    if (cameraRef.current && controlsRef.current) {
      // Ustawienie pozycji kamery
      cameraRef.current.position.set(centerMap[0], cameraZoom, centerMap[1]);
      cameraRef.current.updateProjectionMatrix();

      // Ustawienie targetu kontrolera
      const target =
        cameraRotation === 0
          ? [centerMap[0], 0, centerMap[1] + 0.01]
          : [centerMap[0] + 0.01, 0, centerMap[1]];
      controlsRef.current.target.set(...target);

      // Wymuszenie aktualizacji kontrolera
      controlsRef.current.update();
    }
  }, [centerMap, cameraZoom, cameraRotation]);

  // Efekt uruchamiany po zmianie elementów do usunięcia
  useEffect(() => {
    const copy = [...arrayItemsToRemove];
    if (arrayItemsToRemove && arrayItemsToRemove.length > 0) {
      deleteObject(arrayItemsToRemove, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        zoneId: zoneId,
      });
      setArrayItemsToRemove([]);
      setTimeout(() => {
        setArrayItemsToAdd(copy);
      }, 1000);
    }
  }, [arrayItemsToRemove]);

  // Efekt uruchamiany po zmianie elementów do dodania
  useEffect(() => {
    if (arrayItemsToAdd && arrayItemsToAdd.length > 0) {
      arrayItemsToAdd.forEach((item) => {
        AddItemToCanvas({
          setObjectOnCanvas,
          key: item.uniqueId,
          uniqueId: item.uniqueId,
          shapeId: item.shapeId,
          address: item.address,
          department: item.department,
          shape: item.objectName,
          color: item.color,
          position: [
            item.x / 100,
            item.z / 100 + item.h / 100 / 4,
            (item.y / 100) * -1,
          ],
          shelfs: item.shelfs,
          allObjects: allObjects,
          editMode: editMode,
          rotation: item.rotation,
          controlsRef: controlsRef.current,
          x1: item.x1_frame,
          x2: item.x2_frame,
          y1: item.y1_frame,
          y2: item.y2_frame,
          attributes: item.attributes,
        });
      });

      setArrayItemsToAdd([]);
    }
  }, [arrayItemsToAdd]);

  // Efekt uruchamiany po zmianie punktów A i B oraz aktywnego elementu lokalizacji
  useEffect(() => {
    const copyObject = { ...startStopLocation };

    if (activeLocationItem === "default") {
      if (pointA && pointB) {
        const item = copyObject;
        item.defaultStartLocation.xCoordinateInMeters =
          parseFloat(pointA.x.toFixed(2)) * -1;
        item.defaultStartLocation.yCoordinateInMeters = parseFloat(
          pointA.z.toFixed(2)
        );
        item.defaultEndLocation.xCoordinateInMeters =
          parseFloat(pointB.x.toFixed(2)) * -1;
        item.defaultEndLocation.yCoordinateInMeters = parseFloat(
          pointB.z.toFixed(2)
        );
      }
    } else {
      const overrides = copyObject.startEndOverrides;
      if (pointA && pointB) {
        const item = overrides[activeLocationItem];
        item.Override = true;
        item.startLocation = {
          color: item.startLocation.color,
          xCoordinateInMeters: parseFloat(pointA.x.toFixed(2)) * -1,
          yCoordinateInMeters: parseFloat(pointA.z.toFixed(2)),
        };
        item.endLocation = {
          color: item.endLocation.color,
          xCoordinateInMeters: parseFloat(pointB.x.toFixed(2)) * -1,
          yCoordinateInMeters: parseFloat(pointB.z.toFixed(2)),
        };
      }
    }

    if (pointA && pointB) {
      axios
        .post(
          API_URL2 +
            `/VirtualStore/Shop/${shopId}/${zoneId}/start-stop-location`,
          copyObject
        )
        .then((response) => {
          if (response.status === 200) {
            setPointA(null);
            setPointB(null);
            setGetLocationsMode(false);
            setStartStopLocation(copyObject);
            setActiveLocationItem("default");
          }
        });
    }
  }, [pointA, pointB, activeLocationItem]);

  // Funkcja do zmiany koloru i tekstu elementów
  const changeColorAndText = (elements) => {
    if (elements.length > 0) {
      const updatedObjects = objectOnCanvas.map((object) => {
        const item = elements.find(
          (el) => el.shapeUid === object.props.uniqueId
        );
        if (item) {
          return {
            ...object,
            props: {
              ...object.props,
              color: new THREE.Color(trim(item.rgb)),
              address: `${item.display1} \n ${item.display2} \n ${item.dataPercent}`,
              department: item.department,
            },
          };
        }

        return object;
      });

      setObjectOnCanvas(updatedObjects);
    }
  };

  // Funkcja do zmiany koloru na HEX
  const changeColorToHEX = (elements, color) => {
    const updatedObjects = objectOnCanvas.map((object) => {
      const item = elements.find((el) => {
        return el.uniqueId === object.props.uniqueId;
      });

      if (item) {
        return {
          ...object,
          props: {
            ...object.props,
            color: new THREE.Color(color),
          },
        };
      }

      return object;
    });

    setObjectOnCanvas(updatedObjects);
    setSelected([]);
  };

  // Funkcja do wyszukiwania x,y według shapeUid
  const findElementByShapeUid = (shapeUid) => {
    const item = objectOnCanvas.find((el) => {
      return el.props.uniqueId === shapeUid;
    });
    return item;
  };

  // Function to handle export selection completion
  const handleExportSelectionComplete = (selection) => {
    if (!selection || !selection.center || !selection.width || !selection.height) {
      toast.error('Nieprawidłowy obszar zaznaczenia', { type: "error" });
      return;
    }

    setExportSelectionArea(selection);
    
    // Store original camera position and target
    if (cameraRef.current && controlsRef.current) {
      setOriginalCameraPosition(cameraRef.current.position.clone());
      setOriginalCameraTarget(controlsRef.current.target.clone());
    }
    
    // Center camera on selection
    centerCameraOnSelection(selection);
    
    // Capture and save image after a short delay
    setTimeout(() => {
      // Hide UI elements temporarily for clean capture
      const uiElements = document.querySelectorAll(`
        .export-selection-overlay,
        .printer-button,
        .top-bar,
        .right-toolbar,
        .left-menu,
        .right-menu,
        .bottom-summary-bar,
        .switcher-3d,
        .battery-menu,
        .context-menu,
        .modal
      `);
      
      // Store original display values
      const originalDisplays = [];
      uiElements.forEach((element, index) => {
        if (element && element.style) {
          originalDisplays[index] = element.style.display;
          element.style.display = 'none';
        }
      });
      
      // Hide selection rectangle by setting a flag
      setExportSelectionActive(false);
      
      // Capture the canvas as image after a brief delay to ensure rectangle is hidden
      setTimeout(() => {
        const canvas = document.querySelector('canvas');
        if (canvas && threeRefs.gl && threeRefs.camera && threeRefs.scene) {
          try {
            // Store original renderer settings
            const originalPixelRatio = threeRefs.gl.getPixelRatio();
            const originalSize = threeRefs.gl.getSize(new THREE.Vector2());
            
            // Calculate optimal canvas size based on selection aspect ratio
            const aspectRatio = selection.width / selection.height;
            const maxSize = 4000; // Maximum resolution for good quality and performance
            let width, height;
            
            if (aspectRatio > 1) {
              width = maxSize;
              height = maxSize / aspectRatio;
            } else {
              height = maxSize;
              width = maxSize * aspectRatio;
            }
            
            // Ensure minimum size for good quality
            width = Math.max(width, 2000);
            height = Math.max(height, 2000);
            
            // Temporarily set renderer resolution for capture
            threeRefs.gl.setPixelRatio(1);
            threeRefs.gl.setSize(width, height, false);
            
            // Update camera aspect ratio for the new size
            threeRefs.camera.aspect = width / height;
            threeRefs.camera.updateProjectionMatrix();
            
            // Force a render to ensure everything is ready
            threeRefs.gl.render(threeRefs.scene, threeRefs.camera);
            
            // Create a temporary canvas for the image
            const tempCanvas = document.createElement('canvas');
            const tempContext = tempCanvas.getContext('2d');
            
            tempCanvas.width = width;
            tempCanvas.height = height;
            
            // Enable image smoothing for better quality
            tempContext.imageSmoothingEnabled = true;
            tempContext.imageSmoothingQuality = 'high';
            
            // Draw the canvas onto the temp canvas
            tempContext.drawImage(canvas, 0, 0, width, height);
            
            // Restore original renderer settings
            threeRefs.gl.setPixelRatio(originalPixelRatio);
            threeRefs.gl.setSize(originalSize.x, originalSize.y, false);
            threeRefs.camera.aspect = originalSize.x / originalSize.y;
            threeRefs.camera.updateProjectionMatrix();
            
            // Convert to blob and download
            tempCanvas.toBlob((blob) => {
              if (blob) {
                // Create download link
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `map_export_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.jpg`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                
                // Show success message with resolution info
                toast.success(`Obraz został zapisany jako JPG (${width}x${height}px)`, { type: "success" });
              } else {
                toast.error('Nie udało się utworzyć obrazu', { type: "error" });
              }
              
              // Restore UI elements
              uiElements.forEach((element, index) => {
                if (element && element.style && originalDisplays[index] !== undefined) {
                  element.style.display = originalDisplays[index];
                }
              });
              
              // Reset camera position and clean up
              resetCameraPosition();
              setShowExportModal(false);
              setExportSelectionActive(false);
              setExportSelectionArea(null);
              document.body.style.cursor = "default";
            }, 'image/jpeg', 0.95); // High JPEG quality
          } catch (error) {
            console.error('Error during export:', error);
            toast.error('Wystąpił błąd podczas eksportu', { type: "error" });
            
            // Restore UI elements on error
            uiElements.forEach((element, index) => {
              if (element && element.style && originalDisplays[index] !== undefined) {
                element.style.display = originalDisplays[index];
              }
            });
            
            resetCameraPosition();
            setShowExportModal(false);
            setExportSelectionActive(false);
            setExportSelectionArea(null);
            document.body.style.cursor = "default";
          }
        } else {
          // Restore UI elements if capture failed
          uiElements.forEach((element, index) => {
            if (element && element.style && originalDisplays[index] !== undefined) {
              element.style.display = originalDisplays[index];
            }
          });
          
          toast.error('Nie udało się zapisać obrazu - brak wymaganych komponentów', { type: "error" });
          resetCameraPosition();
          setShowExportModal(false);
          setExportSelectionActive(false);
          setExportSelectionArea(null);
          document.body.style.cursor = "default";
        }
      }, 200); // Reduced delay for better responsiveness
    }, 300);
  };

  // Function to center camera on selection area
  const centerCameraOnSelection = (selection) => {
    if (!cameraRef.current || !controlsRef.current || !selection) return;
    
    const { center, width, height } = selection;
    
    // Validate selection data
    if (!center || typeof width !== 'number' || typeof height !== 'number' || width <= 0 || height <= 0) {
      console.error('Invalid selection data:', selection);
      return;
    }
    
    // Calculate appropriate camera distance based on selection size and field of view
    const fov = cameraRef.current.fov * (Math.PI / 180); // Convert to radians
    
    // Calculate camera distance to fit the selection in view
    // Use the larger dimension to ensure the selection fits completely
    const maxDimension = Math.max(width, height);
    const cameraDistance = (maxDimension / 2) / Math.tan(fov / 2) * 1.1; // 10% padding
    
    // Ensure minimum camera distance for visibility
    const finalCameraDistance = Math.max(cameraDistance, 2);
    
    // Set camera position - use correct coordinate mapping for top-down view
    // In this coordinate system: X is left-right, Z is forward-backward, Y is up-down
    cameraRef.current.position.set(
      center.x,           // X coordinate (left-right)
      finalCameraDistance, // Y coordinate (height above ground)
      center.z            // Z coordinate (forward-backward)
    );
    
    // Set camera target to the center of the selection on the ground plane
    controlsRef.current.target.set(
      center.x,  // Target X
      0,         // Target Y (ground level)
      center.z   // Target Z
    );
    
    // Update camera and controls
    cameraRef.current.updateProjectionMatrix();
    controlsRef.current.update();
    
    // Force a render to ensure the camera position is applied
    if (threeRefs.gl && threeRefs.scene) {
      threeRefs.gl.render(threeRefs.scene, threeRefs.camera);
    }
  };

  // Function to reset camera to original position
  const resetCameraPosition = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    
    if (originalCameraPosition && originalCameraTarget) {
      cameraRef.current.position.copy(originalCameraPosition);
      controlsRef.current.target.copy(originalCameraTarget);
      cameraRef.current.updateProjectionMatrix();
      controlsRef.current.update();
    }
  };

  useEffect(() => {
    if (view2D) {
      centerMapToWalls(walls);
    }
  }, [view2D]);

  useEffect(() => {
    if (inventoryId) {
      getStatistics();
    }
  }, [inventoryId]);

  useEffect(() => {
    if (objectOnCanvas.length > 0) {
      if (editMode === "4" && !batteryLoaded) {
        getBatteryStatus();
        setBatteryLoaded(true);
      }
    }
  }, [objectOnCanvas, batteryLoaded]);

  // Effect to handle export modal activation
  useEffect(() => {
    if (showExportModal) {
      setExportSelectionActive(true);
      // Change cursor to indicate selection mode
      document.body.style.cursor = "crosshair";
    } else {
      setExportSelectionActive(false);
      setExportSelectionArea(null);
      // Reset cursor
      document.body.style.cursor = "default";
    }
  }, [showExportModal]);

  useEffect(() => {
    if (settingNewPOK) {
      const data = 
        {
          displayName: "POK",
          uid: "POK",
          zone: zoneId,
          x: POKposition.x*-100,
          y: POKposition.z*100
        }
      axios.post(API_URL2 + `/VirtualStore/${shopId}/POK`, [data])
        .then((response) => {
          console.log(response);
          setSettingNewPOK(false);
        })
        .catch((error) => {
    console.log('POKposition useEffect', POKposition).log(error);
      });
    }
  }, [POKposition]);

  useEffect(() => {
      axios.get(API_URL2 + `/VirtualStore/${shopId}/POK`)
        .then((response) => {
          console.log('response', response)
          setPOKposition({x: response.data[0].x/100*-1, y:0, z: response.data[0].y/100})
          setSettingNewPOK(false);
        })
        .catch((error) => {
        console.log(error);
      });
    
  }, []);

  return (
    <div
      className="App"
      style={{
        cursor:
          getLocationsMode || scLocationsMode || addingWallMode || scaleModal || settingNewPOK || exportSelectionActive
            ? "crosshair"
            : "default",
      }}
    >
      {!mapDataLoaded && <LoaderComponent />}
      {mapLoading ? <LoaderComponent /> : ""}
      {dataLoading ? <LoaderComponent /> : ""}

      {exportSelectionActive && (
        <div className="export-selection-overlay">
          Zaznacz obszar do zapisania jako JPG
          <small>
            Przytrzymaj CTRL i przeciągnij aby zaznaczyć prostokąt
          </small>
          <small style={{ fontSize: "12px", opacity: 0.6, marginTop: "5px" }}>
            Naciśnij ESC aby anulować
          </small>
        </div>
      )}

      {batteryShowMode && selected.length === 1 && (
        <BatteryMenu selectedItem={selected[0]} />
      )}

      {editMode !== "0" && (
        <>
          <Switcher3D view2D={view2D} setView2D={setView2D} />
          <TopBar
            shopname={shopName}
            zones={zones}
            setCenterAtElementAddress={setCenterAtElementAddress}
            pickingWalkId={pickingWalkId}
          />
        </>
      )}
      {<PrinterButton setShowExportModal={setShowExportModal} />}

      {editMode === "3" || editMode === "2" || editMode === "1" ? (
        <>
          <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
          <LeftMenuComponent
            leftMenuOpened={leftMenuOpened}
            setLeftMenuOpened={setLeftMenuOpened}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
            changeColorAndText={changeColorAndText}
            setOcadoPickingPoints={setOcadoPickingPoints}
            setPickingWalkId={setPickingWalkId}
          />
        </>
      ) : (
        ""
      )}

      {(editMode === "2" || editMode === "4") && (
        <>
          {contextMenu.show && selected.length > 0 ? (
            <ContextMenu
              style={{ top: contextMenu.posY, left: contextMenu.posX }}
              selectedItems={selected.length}
              contextMenu={contextMenu}
              setContextMenuAction={setContextMenuAction}
              step={step}
              setStep={setStep}
              copingQueue={copingQueue}
              setCopingQueue={setCopingQueue}
            />
          ) : (
            ""
          )}
          <RightToolbar
            sceneData={sceneData}
            setTransformControlsMode={setTransformControlsMode}
            transformControlsMode={transformControlsMode}
            activeItem={active}
            itemEdited={itemEdited}
            setItemEdited={setItemEdited}
            rotate15degMode={rotate15degMode}
            setRotate15degMode={setRotate15degMode}
            setAddItemModalOpen={setAddItemModalOpen}
            setShowGrid={setShowGrid}
            showGrid={showGrid}
            scaleBackground={scaleBackground}
            setMapDataLoaded={setMapDataLoaded}
            setMapLoading={setMapLoading}
            setHelpModalActive={setHelpModalActive}
            setScaleModal={setScaleModal}
            settingPOK={settingPOK}
            startStopLocation={startStopLocation}
            setGetLocationsMode={setGetLocationsMode}
            setScLocationsMode={setScLocationsMode}
            setActiveLocationItem={setActiveLocationItem}
            activeLocationItem={activeLocationItem}
            setPointA={setPointA}
            setPointB={setPointB}
            setSettingNewPOK={setSettingNewPOK}
            settingNewPOK={settingNewPOK}
            scLocations={scLocations}
            scLocationsMode={scLocationsMode}
            setActiveSCItemIndex={setActiveSCItemIndex}
            addingWallMode={addingWallMode}
            setAddingWallMode={setAddingWallMode}
            setShowExportModal={setShowExportModal}
            GetBackgroundData={GetBackgroundData}
            addressingMode={addressingMode}
            setAddressingMode={setAddressingMode}
            centerMapToWalls={centerMapToWalls}
            walls={walls}
            setBatteryShowMode={setBatteryShowMode}
            batteryShowMode={batteryShowMode}
          />

          {scaleModal && (
            <>
              {scalePointA && scalePointB && (
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    zIndex: 500,
                    backgroundColor: "#222",
                    color: "white",
                    borderRadius: "5px",
                    border: 0,
                    outline: 0,
                    padding: "5px 10px",
                  }}
                >
                  <h4
                    style={{
                      margin: "12px 0",
                    }}
                  >
                    Zaznaczona odległość:
                  </h4>
                  <input
                    style={{
                      margin: "0 0 12px 0",
                    }}
                    type="text"
                    onChange={(e) => {
                      setScaleDeclareDistance(e.target.value);
                    }}
                  />{" "}
                  cm <br />
                  <button
                    style={{
                      padding: "5px 10px",
                      backgroundColor: "#555",
                      color: "white",
                      border: 0,
                      outline: 0,
                      cursor: "pointer",
                      width: "100%",
                      borderRadius: "5px",
                    }}
                    onClick={() => {
                      saveScale();
                    }}
                  >
                    Zapisz
                  </button>
                </div>
              )}
            </>
          )}

          {showAddressModal ? (
            <SetAddressModal
              selected={selected}
              setShowAddressModal={setShowAddressModal}
              defaultValue={defaultAddressModal}
              shopId={shopId}
            />
          ) : (
            ""
          )}

          {rotateElModal ? (
            <RotateElements
              selected={selected}
              setRotateElModal={setRotateElModal}
              shopId={shopId}
              sceneData={sceneData}
            />
          ) : (
            ""
          )}

          {splitElementModal ? (
            <SplitModal
              selected={selected}
              setSplitElementModal={setSplitElementModal}
              setContextMenuAction={setContextMenuAction}
              AddItemToCanvas={AddItemToCanvas}
              setObjectOnCanvas={setObjectOnCanvas}
              allObjects={allObjects}
              editMode={editMode}
              controlsRef={controlsRef}
            />
          ) : (
            ""
          )}

          {changeAddressModal ? (
            <ChangeAddressModal
              setChangeAddressModal={setChangeAddressModal}
              selected={selected}
              addressModalMode={addressModalMode}
              changeAddressOfElement={changeAddressOfElement}
            />
          ) : (
            ""
          )}

          {helpModalActive ? <HelpModal /> : ""}
        </>
      )}

      <Suspense fallback={<LoaderComponent />}>
        <Canvas
          itemID="canvas"
          ref={canvasRef}
          // onWheel={() => wheelHandler()}
          // frameloop="demand"
        >
          <ThreeRefsProvider setThreeRefs={setThreeRefs} />
          <ArrowMoveItems selected={selected} />
          <CameraController
            key={centerAtElementAddress}
            targetAddress={centerAtElementAddress}
            setCenterAtElementAddress={setCenterAtElementAddress}
            sceneData={sceneData}
            controlsRef={controlsRef}
            cameraRef={cameraRef}
            setSelected={setSelected}
          />
          {uids === "0" ? (
            <SCLocations
              scLocationsMode={scLocationsMode}
              locations={scLocations}
              setScLocations={setScLocations}
              activeSCItemIndex={activeSCItemIndex}
              setScLocationsMode={setScLocationsMode}
            />
          ) : (
            ""
          )}
          {getLocationsMode && (
            <GetClickedCoords setPointA={setPointA} setPointB={setPointB} />
          )}

          {settingNewPOK && (
            <GetClickedCoords setPointA={setPOKposition} setPointB={null} mode="oneLocation" />
          )}

          {scaleModal && (
            <GetClickedCoords
              setPointA={setScalePointA}
              setPointB={setScalePointB}
            />
          )}

          {exportSelectionActive && (
            <ExportSelection
              isActive={exportSelectionActive}
              onSelectionComplete={handleExportSelectionComplete}
              cameraRef={cameraRef}
              controlsRef={controlsRef}
              setShowExportModal={setShowExportModal}
            />
          )}

          <PerspectiveCamera
            ref={cameraRef}
            makeDefault
            position={[centerMap[0], cameraZoom, centerMap[1]]}
          />
          <MapControls
            zoomSpeed={5}
            makeDefault
            ref={controlsRef}
            enableDamping={false}
            enableRotate={!view2D}
            minZoom={10}
            // maxPolarAngle={Math.PI / 2}
            target={
              cameraRotation === 0
                ? [centerMap[0], 0, centerMap[1] + 0.01]
                : [centerMap[0] + 0.01, 0, centerMap[1]]
            }
            onMouseMove={() => {
              // Wymuś ponowne renderowanie sceny przy ruchu kamery
              if (canvasRef.current) {
                canvasRef.current.requestRender();
              }
            }}
          />

          {active && selected.length === 1 && editMode === "2" && (
            <TransformControls
              space="local"
              showX={showX}
              showY={showY}
              showZ={showZ}
              object={active}
              mode={transformControlsMode}
              rotationSnap={(snapRotateNumber * Math.PI) / 180}
              translationSnap={0.01}
              rotateOnAxis={true}
            />
          )}
          <Select
            multiple
            box
            onChange={(event) => {
              if (editMode !== "0") {
                // Najpierw usuwamy wireframe z poprzednio zaznaczonych elementów
                selected.forEach((item) => {
                  if (item.material) {
                    item.material.wireframe = false;
                  }
                });

                setSelectedHandle(event);
              }
            }}
            onContextMenu={(e) => {
              setContextMenu({
                show: true,
                posX: e.pageX,
                posY: e.pageY,
              });
            }}
          >
            {backgroundImage && <TexturedPlane />}
            {[...objectOnCanvas]}
          </Select>
          {showGrid ? (
            <Grid
              position={[0, 0, 0]}
              gridSize={[100, 100]}
              cellSize={1}
              sectionSize={1}
              sectionColor="#eee"
              sectionThickness={1}
              infiniteGrid={true}
            />
          ) : (
            ""
          )}

          <ambientLight args={[0xffffff]} intensity={1} />

          <Test />
          {/* <GizmoViewport position={[0, 0, 0]} /> */}
          {/* <Stats className="own-stats" /> */}
          {(salesman && mapDataLoaded) ||
          (ocadoPickingPoints &&
            ocadoPickingPoints.length > 0 &&
            mapDataLoaded) ? (
            <TravelingSalesman
              ocadoPickingPoints={ocadoPickingPoints}
              findElementByShapeUid={findElementByShapeUid}
            />
          ) : (
            ""
          )}

          {uids === "0" || inventoryModeQ ? (
            <Floor floorDimensions={floorDimensions} centerMap={centerMap} />
          ) : (
            ""
          )}

          {startStopLocation &&
          startStopLocation.defaultStartLocation &&
          editMode !== "0" ? (
            <POK
              position={[
                startStopLocation.defaultStartLocation.xCoordinateInMeters * -1,
                startStopLocation.defaultStartLocation.yCoordinateInMeters,
              ]}
              text="A"
              color={startStopLocation.defaultStartLocation.color}
            />
          ) : (
            ""
          )}

          {POKposition && (
        <POK
              position={[POKposition.x, POKposition.z]}
              text="POK"
              color={"#000000"}
            />
          )}
          {startStopLocation &&
          startStopLocation.defaultEndLocation &&
          editMode !== "0" ? (
            <POK
              position={[
                startStopLocation.defaultEndLocation.xCoordinateInMeters * -1,
                startStopLocation.defaultEndLocation.yCoordinateInMeters,
              ]}
              text="Z"
              color={startStopLocation.defaultEndLocation.color}
            />
          ) : (
            ""
          )}

          {startStopLocation &&
          startStopLocation.startEndOverrides &&
          startStopLocation.startEndOverrides.length > 0 &&
          editMode !== "0"
            ? startStopLocation.startEndOverrides.map((item, key) => {
                return (
                  <>
                    <POK
                      position={[
                        item.startLocation.xCoordinateInMeters * -1,
                        item.startLocation.yCoordinateInMeters,
                      ]}
                      text="A"
                      color={item.startLocation.color}
                    />
                    <POK
                      position={[
                        item.endLocation.xCoordinateInMeters * -1,
                        item.endLocation.yCoordinateInMeters,
                      ]}
                      text="Z"
                      color={item.endLocation.color}
                    />
                  </>
                );
              })
            : ""}

          {sectionColors && uids === "0" && sectionColors.length > 0
            ? sectionColors.map((section, key) => {
                return (
                  <Label
                    key={key}
                    section={{
                      badgeLink: section.badgeLink,
                      section: section.section,
                    }}
                    x={(section.x0 * -1) / 100}
                    y={section.y0 / 100}
                  />
                );
              })
            : ""}

          {POKposition && POKposition[0] ? <POK position={POKposition} /> : ""}

          {(walls && uids === "0" && walls.length > 0) ||
          (walls && inventoryModeQ && walls.length > 0)
            ? walls.map((wall, key) => {
                return (
                  <Wall
                    wallId={wall.wallId}
                    x={(wall.x / 100) * -1}
                    y={wall.y / 100}
                    width={wall.width / 100}
                    depth={wall.depth / 100}
                    rotation={wall.rotation}
                    shopId={shopId}
                    zoneId={zoneId}
                  />
                );
              })
            : ""}

          {addingWallMode ? (
            <AddWallComponent
              shopId={shopId}
              zoneId={zoneId}
              setWalls={setWalls}
            />
          ) : null}
        </Canvas>
      </Suspense>
      {editMode !== "0" && inventoryModeQ !== "true" && addressingMode && (
        <RightAdvancedMenu
          advancedMenuActive={advancedMenuActive}
          selected={selected}
          setContextMenuAction={setContextMenuAction}
          objectOnCanvas={objectOnCanvas}
          setObjectOnCanvas={setObjectOnCanvas}
          allObjects={allObjects}
          setArrayItemsToRemove={setArrayItemsToRemove}
          setArrayItemsToAdd={setArrayItemsToAdd}
          splitElements={splitElements}
          changeAddressOfElement={changeAddressOfElement}
        />
      )}

      {inventoryModeQ === "true" && (
        <InventoryModal
          selected={selected}
          setSelected={setSelected}
          changeColorAndText={changeColorToHEX}
          statictics={statictics}
        />
      )}
      {editMode === "2" && (
        <>
          <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
          <RightMenu
            rightMenuOpened={rightMenuOpened}
            setRightMenuOpened={setRightMenuOpened}
            backgroundImage={backgroundImage}
            setBackgroundImage={setBackgroundImage}
            shopId={shopId}
            scaleBackground={scaleBackground}
            setScaleBackground={setScaleBackground}
            setMapLoading={setMapLoading}
          />
          {addItemModalOpen && (
            <AddNewItemModal
              setObjectOnCanvas={setObjectOnCanvas}
              setAddItemModalOpen={setAddItemModalOpen}
              controlsRef={controlsRef}
              allObjects={allObjects}
              catalogueRows={catalogueRows}
              setCatalogueRows={setCatalogueRows}
              transformControlsMode={transformControlsMode}
              editMode={editMode}
            />
          )}
          {active && (
            <BottomSummaryBar
              activeItem={active}
              selected={selected}
              setSelected={setSelected}
              sceneData={sceneData}
            />
          )}

          {scaleBackgroundModal && scaleBackgroundMode && (
            <ScaleBackgroundModal
              setScaleBackgroundModal={setScaleBackgroundModal}
              scaleBackground={scaleBackground}
              setScaleBackground={setScaleBackground}
            />
          )}
        </>
      )}

      {filterModal && (
        <FilterModal
          filterModal={filterModal}
          setFilterModal={setFilterModal}
        />
      )}

      <ToastContainer position="top-right" autoClose={2500} />
      {editMode !== "0" ? (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            zIndex: 9999,
            transform: "translate(-50%, -50%)",
            opacity: 0.35,
            fontSize: "26px",
          }}
        >
          +
        </div>
      ) : (
        ""
      )}
    </div>
  );
};

export default App;
