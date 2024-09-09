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
  useTexture,
  PerspectiveCamera,
} from "@react-three/drei";
import { useEffect, useRef, useState, Suspense } from "react";
import { RightMenu } from "./components/RightMenu/RightMenu";
import { RightMenuOpener } from "./components/RightMenu/RightMenuOpener";
import { LeftMenuComponent } from "./components/LeftMenu/LeftMenuComponent";
import { LeftMenuOpener } from "./components/LeftMenu/LeftMenuOpener";
import { RightToolbar } from "./components/RightToolbar/RightToolbar";
import { AddNewItemModal } from "./components/Modal/AddNewItem/AddNewItemModal";
import axios from "axios";
import { API_URL2 } from "./env";
import { AddItemToCanvas } from "./components/models/AddItemToCanvas";
import { BottomSummaryBar } from "./components/BottomSummaryBar/BottomSummaryBar";
import { FilterModal } from "./components/Modal/FilterModal/FilterModal";
import { useParams, useSearchParams, useLocation } from "react-router-dom";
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
import { isNumber, trim } from "lodash";
import { SaveConfigToAPI } from "./components/models/SaveConfigToAPI";
import { CopingGroupElements } from "./components/models/CopingGroupElements";
import { SetAddressModal } from "./components/Modal/SetAddressModal/SetAddressModal";
import { ChangeAddressModal } from "./components/Modal/ChangeAddressModal/ChangeAddressModal";
import { EditButton } from "./components/EditButton";
import { Switcher3D } from "./components/Switcher3D";
import { RotateElements } from "./components/Modal/RotateElements/RotateElements";
import { SaveMapToAPI } from "./components/models/SaveMapToAPI";
import { LoaderComponent } from "./components/Modal/Loader/LoaderComponent";
import { ScaleBackgroundModal } from "./components/Modal/ScaleBackgroundModal/ScaleBackgroundModal";
import { SplitModal } from "./components/Modal/SplitModal/SplitModal";
import { RightAdvancedMenu } from "./components/RightAdvancedMenu/RightAdvancedMenu";
import { HelpModal } from "./components/Modal/HelpModal/HelpModal";
import { getMapData } from "./components/models/GetMapData";
import useExtraReportData from "./components/Hooks/useExtraReportData";
import GetClickedCoords from "./components/Camera/GetClickedCoords";
import Floor from "./components/Objects/Floor";
import POK from "./components/Objects/POK";
import { Label } from "./components/Objects/Label";
import moment from "moment";
import { Wall } from "./components/Objects/Wall";
import { TravelingSalesman } from "./components/TravelingSalesman/TravelingSalesman";
import { SCLocations } from "./components/Objects/SCLocations";
import { AddWallComponent } from "./components/AddWallComponent";
import { PrinterButton } from "./components/PrinterButton";
import { GizmoViewport } from "@react-three/drei";
import CameraController from "./components/Camera/CameraController";
import { InventoryModal } from "./components/Modal/InventoryModal/InventoryModal";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const App = ({ salesman }) => {
  const [rightMenuOpened, setRightMenuOpened] = useState(false);
  const [leftMenuOpened, setLeftMenuOpened] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState();
  const [backgroundWidth, setBackgroundWidth] = useState(500);
  const [backgroundHeight, setBackgroundHeight] = useState(500);
  const [selected, setSelected] = useState([]);
  const [objectOnCanvas, setObjectOnCanvas] = useState([]);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [transformControlsMode, setTransformControlsMode] =
    useState("translate");
  const [rotate15degMode, setRotate15degMode] = useState(true);
  const [snapRotateNumber, setSnapRotateNumber] = useState();
  const [mapDataLoaded, setMapDataLoaded] = useState(false);
  const [showX, setShowX] = useState(true);
  const [showY, setShowY] = useState(true);
  const [showZ, setShowZ] = useState(true);
  const active = selected[0];
  const canvasRef = useRef();
  const controlsRef = useRef();
  const [sceneData, setSceneData] = useState();
  const appRender = useRef(0);
  const [itemEdited, setItemEdited] = useState(false);
  const [view2D, setView2D] = useState(true);
  const [filterModal, setFilterModal] = useState(null);
  const [dataType, setDataType] = useState(null);
  const [contextMenu, setContextMenu] = useState({});
  const [contextMenuAction, setContextMenuAction] = useState();
  const [shopName, setShopName] = useState();
  const [step, setStep] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [defaultAddressModal, setDefaultAddressModal] = useState();
  const [changeAddressModal, setChangeAddressModal] = useState(false);
  const [splitElementModal, setSplitElementModal] = useState(false);
  const [catalogueRows, setCatalogueRows] = useState();
  const copyElements = useRef();
  const [allObjects, setAllObjects] = useState();
  const [rotateElModal, setRotateElModal] = useState();
  const [scaleBackgroundModal, setScaleBackgroundModal] = useState(false);
  const [scaleBackground, setScaleBackground] = useState(1);
  const [scaleBackgroundMode, setScaleBackgroundMode] = useState(false);
  const [myZoom, setMyZoom] = useState(0);
  const [zones, setZones] = useState([]);
  const [mapLoading, setMapLoading] = useState(false);
  const [advancedMenuActive, setAdvancedMenuActive] = useState(false);
  const [started2dPosition, setStarted2dPosition] = useState();
  const [helpModalActive, setHelpModalActive] = useState(false);
  const [pastedElements, setPastedElements] = useState([]);
  const [scaleModal, setScaleModal] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [mapSettingPosition, setMapSettingPosition] = useState(false);
  const [settingPOK, setSettingPOK] = useState(false);
  const [POKposition, setPOKposition] = useState(null);
  const [centerMap, setCenterMap] = useState([0, 0]);
  const [floorDimensions, setFloorDimensions] = useState([1, 1]);
  const [settingCameraZoom, setSettingCameraZoom] = useState(false);
  const [arrayItemsToRemove, setArrayItemsToRemove] = useState([]);
  const [arrayItemsToAdd, setArrayItemsToAdd] = useState([]);
  const [stepToBack, setStepToBack] = useState(1);
  const [walls, setWalls] = useState([]);
  const [sectionColors, setSectionColors] = useState([]);
  const [getLocationsMode, setGetLocationsMode] = useState(false);
  const [startStopLocation, setStartStopLocation] = useState([]);
  const [pointA, setPointA] = useState(null);
  const [pointB, setPointB] = useState(null);
  const [activeLocationItem, setActiveLocationItem] = useState(null);
  const [scLocationsMode, setScLocationsMode] = useState(false);
  const [activeSCItemIndex, setActiveSCItemIndex] = useState(null);
  const [scLocations, setScLocations] = useState([]);
  const [addingWallMode, setAddingWallMode] = useState(false);
  const [centerAtElementAddress, setCenterAtElementAddress] = useState("");
  const [showInventoryModal, setShowInventoryModal] = useState(true);

  const query = useQuery();
  const shopIdQ = query.get("shopIdQ");
  const zoneIdQ = query.get("zoneIdQ");
  const reportIdQ = query.get("reportIdQ");
  const timingRefresh = query.get("timingRefresh");
  const inventoryModeQ = query.get("inventoryMode");

  const cameraRef = useRef();

  appRender.current++;

  const { shopId, editMode, selectedId, reportId, zoneId } = useParams();

  const { extraReportData, fontSize, setColorsAndTexts } = useExtraReportData(
    setDataLoading,
    reportId !== "0" ? reportId : dataType,
    sceneData
  );

  function TexturedPlane() {
    const planeRef = useRef();
    const texture = useTexture(
      backgroundImage ? backgroundImage : "img/empty.jpg"
    );
    const material = new THREE.MeshBasicMaterial({
      color: "white",
      map: texture,
    });
    material.side = THREE.DoubleSide;

    if (backgroundImage) {
      return (
        <mesh
          ref={planeRef}
          position={[0, 0, 0]}
          onClick={() => setScaleBackgroundModal(true)}
          uuid={"background-img-own"}
          needsUpdate={true}
          matrixWorldNeedsUpdate={true}
        >
          <Plane
            args={[backgroundWidth / 50, backgroundHeight / 50]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={material}
            scale={scaleBackground}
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

  const getDataInventory = (id) => {
    axios
      .get(
        API_URL2 + `/VirtualStore/Shop/${shopIdQ}/${zoneIdQ}/get-report/` + id
      )
      .then((response) => {
        changeColorAndText(response.data);
      });
  };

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
      });
  };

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
              item.height / 100 / 2,
              item.depth / 100
            );
          } else {
            allObjects2[item.name] = new THREE.BoxGeometry(
              item.width / 100 - 0.1,
              item.height / 100 / 2,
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
        setPOKposition([response.data.pokX, response.data.pokY]);
      });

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

              AddItemToCanvas({
                setObjectOnCanvas,
                key: item.shapeUid,
                shapeUid: item.shapeUid,
                shapeId: item.shapeId,
                address: item.address,
                department: item.department,
                shape: item.objectName,
                color: color,
                position: [item.x / 100, item.z / 100, item.y / 100],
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
  };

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

  useEffect(() => {
    getCatalogueRows();
  }, []);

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
      setShowX(true);
      setShowY(false);
      setShowZ(false);
    }
  }, [transformControlsMode]);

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

  // Dlaczego zapisywać mapę do API po każdej zmianie? //
  useEffect(() => {
    if (backgroundImage) {
      SaveMapToAPI(sceneData.children, shopId, scaleBackground, {
        setMapDataLoaded: setMapDataLoaded,
        setMapLoading: setMapLoading,
      });
    }
  }, [backgroundImage, scaleBackground]);

  if (itemEdited === true) {
    window.onbeforeunload = (event) => {
      event.preventDefault();
      return (event.returnValue = "Nie zapisałeś zmian! Czy chcesz wyjść?");
    };
  } else {
    window.onbeforeunload = null;
  }

  const setSelectedHandle = (event) => {
    if (
      editMode === "3" ||
      editMode === "2" ||
      editMode === "1" ||
      editMode === "0" ||
      inventoryModeQ === "true"
    ) {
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
      } else if (event.length === 0) {
        copySelected = [];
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

  if (active && transformControlsMode === "rotate" && rotate15degMode) {
    const roundedY = Math.round(THREE.MathUtils.radToDeg(active.rotation._y));
    active.rotation._y = THREE.MathUtils.degToRad(roundedY);
  }

  // Skalowanie mapy:
  if (transformControlsMode === "scale") {
    if (active) {
      // active.scale.y = active.scale.x;
      active.scale.z = active.scale.x;
    }
  }

  useEffect(() => {
    if (rotate15degMode) {
      setSnapRotateNumber(15);
    } else {
      setSnapRotateNumber(1);
    }
  }, [rotate15degMode]);

  useEffect(() => {
    if (dataType !== null) {
      setColorsAndTexts(sceneData, extraReportData, fontSize);
    }
  }, [dataType]);

  useEffect(() => {
    if (sceneData && extraReportData && extraReportData.length > 0) {
      setColorsAndTexts(sceneData, extraReportData, fontSize);
    }
  }, [sceneData, extraReportData]);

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
    if (contextMenuAction === "copyToLeft") {
      copyElementToLeft(...selected, {
        shopId: shopId,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        sceneData: sceneData,
        step: step,
        allObjects: allObjects,
        zoneId: zoneId,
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

    if (contextMenuAction === "changeAddresses") {
      setChangeAddressModal(true);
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

    if (contextMenuAction === "reloadCatalogue") {
      getCatalogueRows();
      setContextMenuAction(null);
    }

    if (contextMenuAction === "clearAddresses") {
      resetElementAddress(selected);
      setContextMenuAction(null);
    }
  }, [contextMenuAction]);

  window.addEventListener("resize", onWindowResize, false);

  function onWindowResize() {
    const appContainer = document.querySelector(".App");
    appContainer.style.width = window.innerWidth + "px";
    appContainer.style.height = window.innerHeight + "px";
  }

  document.onkeydown = checkKey;
  function checkKey(e) {
    let step = 0.01;
    if (e.keyCode === 38) {
      moveItems("up", step);
    }

    // COPY ELEMENTS:
    if (e.keyCode === 67 && !advancedMenuActive) {
      if (e.ctrlKey) {
        copyElements.current = selected;
      }
    }

    // PASTE ELEMENTS:
    if (e.keyCode === 86 && !advancedMenuActive) {
      if (e.ctrlKey) {
        CopingGroupElements(copyElements.current, {
          shopId: shopId,
          setObjectOnCanvas: setObjectOnCanvas,
          allObjects: allObjects,
          sceneData: sceneData,
          setSelected: setSelected,
          setPastedElements: setPastedElements,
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
        setStepToBack(stepToBack + 1);

        const body = {
          shopId: shopId,
          dateTime: new Date(moment().subtract(1, "minutes")).toISOString(),
        };

        // axios
        //   .post(API_URL + "/VirtualStore/postHistoryBack", body)
        //   .then((response) => {
        //     if (response.data.success) {
        //       // reload app
        //       window.location.reload();
        //     }
        //   });
      }
    }

    // DELETE OBJECTS
    if (e.keyCode === 46) {
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        zoneId: zoneId,
      });
    } else if (e.keyCode === 40) {
      moveItems("down", step);
    } else if (e.keyCode === 37) {
      moveItems("left", step);
    } else if (e.keyCode === 39) {
      moveItems("right", step);
    }

    if (e.keyCode === 38 && e.ctrlKey) {
      moveItems("up", 0.1);
    } else if (e.keyCode === 40 && e.ctrlKey) {
      moveItems("down", 0.1);
    } else if (e.keyCode === 37 && e.ctrlKey) {
      moveItems("left", 0.1);
    } else if (e.keyCode === 39 && e.ctrlKey) {
      moveItems("right", 0.1);
    }

    if (e.keyCode === 38 && e.shiftKey) {
      moveItems("up", 1);
    } else if (e.keyCode === 40 && e.shiftKey) {
      moveItems("down", 1);
    } else if (e.keyCode === 37 && e.shiftKey) {
      moveItems("left", 1);
    } else if (e.keyCode === 39 && e.shiftKey) {
      moveItems("right", 1);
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

  const moveItems = (direction, step) => {
    if (direction === "up") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x,
          item.position.y,
          item.position.z - step
        );
        item.updateMatrix();
      });
    }
    if (direction === "down") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x,
          item.position.y,
          item.position.z + step
        );
        item.updateMatrix();
      });
    }
    if (direction === "left") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x - step,
          item.position.y,
          item.position.z
        );
        item.updateMatrix();
      });
    }
    if (direction === "right") {
      selected.forEach((item) => {
        item.position.set(
          item.position.x + step,
          item.position.y,
          item.position.z
        );
        item.updateMatrix();
      });
    }
  };

  const wheelHandler = () => {
    if (controlsRef.current && controlsRef.current.object.zoom) {
      setMyZoom(controlsRef.current.object.zoom);
    }
  };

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
  }, [selected]);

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

  const saveScale = () => {
    const AllItems = sceneData.children[0].children;
    let scaleElement = [];
    let scaleCalc = 1;
    AllItems.forEach((item) => {
      if (item.address === "SKALA") {
        scaleElement.push(item);
      }
    });

    scaleElement.forEach((item) => {
      if (item.scale.x !== 1) {
        scaleCalc = scaleBackground / item.scale.x;
      }
    });

    if (scaleCalc) {
      setScaleBackground(scaleCalc);
      SaveMapToAPI(sceneData.children, shopId, scaleCalc, {
        setMapDataLoaded: setMapDataLoaded,
        setMapLoading: setMapLoading,
      });
      deleteObject(scaleElement, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        zoneId: zoneId,
      });
      setScaleModal(false);
      setAddItemModalOpen(false);
      setTransformControlsMode("translate");
    }
  };

  useEffect(() => {
    if (editMode === "3") {
      getMapData(setBackgroundImage, setScaleBackground, shopId);
    }
  }, [mapDataLoaded, editMode, shopId]);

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

  useEffect(() => {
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
    }
  }, [walls]);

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

  const changeColorAndText = (elements) => {
    const updatedObjects = objectOnCanvas.map((object) => {
      const item = elements.find((el) => el.shapeUid === object.props.uniqueId);
      if (item) {
        return {
          ...object,
          props: {
            ...object.props,
            color: new THREE.Color(trim(item.rgb)),
            address: `${item.display1} \n ${item.display2}`,
            department: item.department,
          },
        };
      }

      return object;
    });

    setObjectOnCanvas(updatedObjects);
  };

  return (
    <div
      className="App"
      style={{
        cursor:
          getLocationsMode || scLocationsMode || addingWallMode
            ? "crosshair"
            : "default",
      }}
    >
      {!mapDataLoaded && <LoaderComponent />}
      {mapLoading ? <LoaderComponent /> : ""}
      {dataLoading ? <LoaderComponent /> : ""}

      {editMode === "1" && (
        <>
          <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
          <LeftMenuComponent
            leftMenuOpened={leftMenuOpened}
            setLeftMenuOpened={setLeftMenuOpened}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
            changeColorAndText={changeColorAndText}
          />
          <EditButton />
        </>
      )}

      {editMode !== "0" && (
        <>
          <Switcher3D
            controlsRef={controlsRef}
            view2D={view2D}
            setView2D={setView2D}
            started2dPosition={started2dPosition}
          />
          <TopBar
            shopname={shopName}
            zones={zones}
            setCenterAtElementAddress={setCenterAtElementAddress}
          />
        </>
      )}
      {inventoryModeQ !== "true" && <PrinterButton />}

      {editMode === "3" || editMode === "2" ? (
        <>
          <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
          <LeftMenuComponent
            leftMenuOpened={leftMenuOpened}
            setLeftMenuOpened={setLeftMenuOpened}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
            changeColorAndText={changeColorAndText}
          />
        </>
      ) : (
        ""
      )}

      {editMode === "2" && (
        <>
          {contextMenu.show && selected.length > 0 ? (
            <ContextMenu
              style={{ top: contextMenu.posY, left: contextMenu.posX }}
              selectedItems={selected.length}
              contextMenu={contextMenu}
              setContextMenuAction={setContextMenuAction}
              step={step}
              setStep={setStep}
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
            setBackgroundImage={setBackgroundImage}
            setScaleBackground={setScaleBackground}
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
            scLocations={scLocations}
            scLocationsMode={scLocationsMode}
            setActiveSCItemIndex={setActiveSCItemIndex}
            addingWallMode={addingWallMode}
            setAddingWallMode={setAddingWallMode}
          />

          {scaleModal && (
            <div
              style={{
                position: "absolute",
                bottom: "2px",
                right: "2px",
                zIndex: 500,
              }}
            >
              <button
                onClick={() => {
                  saveScale();
                }}
                style={{
                  backgroundColor: "#FF00FA",
                  color: "white",
                  borderRadius: "5px",
                  border: 0,
                  outline: 0,
                  padding: "5px 10px",
                }}
              >
                Zatwiedź skalę
              </button>
            </div>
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
          frameloop="demand"
        >
          <CameraController
            key={centerAtElementAddress}
            targetAddress={centerAtElementAddress}
            sceneData={sceneData}
            setSelected={setSelected}
          />
          <SCLocations
            scLocationsMode={scLocationsMode}
            locations={scLocations}
            setScLocations={setScLocations}
            activeSCItemIndex={activeSCItemIndex}
            setScLocationsMode={setScLocationsMode}
          />
          {getLocationsMode && (
            <GetClickedCoords setPointA={setPointA} setPointB={setPointB} />
          )}

          <PerspectiveCamera
            ref={cameraRef}
            makeDefault
            position={[centerMap[0], 50, centerMap[1]]}
            rotation={[0, 0, 0]}
          />
          <MapControls
            zoomSpeed={5}
            makeDefault
            ref={controlsRef}
            enableDamping={false}
            // enableRotate={!view2D}
            minZoom={10}
            maxPolarAngle={Math.PI / 2}
            target={[centerMap[0], 0, centerMap[1] + 1]}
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
            onChange={(event) => setSelectedHandle(event)}
            onContextMenu={(e) => {
              setContextMenu({
                show: true,
                posX: e.pageX,
                posY: e.pageY,
              });
            }}
          >
            {/* <Instances /> */}
            <TexturedPlane />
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
          {salesman && mapDataLoaded ? <TravelingSalesman /> : ""}

          <Floor floorDimensions={floorDimensions} centerMap={centerMap} />

          {startStopLocation && startStopLocation.defaultStartLocation ? (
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
          {startStopLocation && startStopLocation.defaultEndLocation ? (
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
          startStopLocation.startEndOverrides.length > 0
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

          {sectionColors && sectionColors.length > 0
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

          {walls && walls.length > 0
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
      {editMode !== "0" && inventoryModeQ !== "true" && (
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

      {inventoryModeQ === "true" && <InventoryModal selected={selected} />}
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
    </div>
  );
};

export default App;
