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
  Line,
  Circle,
  Text,
  Stats,
  PerspectiveCamera,
  Lightformer,
  SpotLight,
} from "@react-three/drei";
import { useEffect, useRef, useState, Suspense } from "react";
import { RightMenu } from "./components/RightMenu/RightMenu";
import { RightMenuOpener } from "./components/RightMenu/RightMenuOpener";
import { LeftMenuComponent } from "./components/LeftMenu/LeftMenuComponent";
import { LeftMenuOpener } from "./components/LeftMenu/LeftMenuOpener";
import { RightToolbar } from "./components/RightToolbar/RightToolbar";
import { AddNewItemModal } from "./components/Modal/AddNewItem/AddNewItemModal";
import axios from "axios";
import { API_URL } from "./env";
import { AddItemToCanvas } from "./components/models/AddItemToCanvas";
import { BottomSummaryBar } from "./components/BottomSummaryBar/BottomSummaryBar";
import { FilterModal } from "./components/Modal/FilterModal/FilterModal";
import { useParams } from "react-router-dom";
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
import { isNumber } from "lodash";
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
import data from "./data/coordinates.json";
import GetClickedCoords from "./components/Camera/GetClickedCoords";
import Floor from "./components/Objects/Floor";
import POK from "./components/Objects/POK";
import { Path, InterpolatedPath } from "./components/Objects/Path";
import { Label } from "./components/Objects/Label";
import { DeleteObject } from "./components/Objects/DeleteObjects";
import moment from "moment";

// function Instances({ count = 50000, temp = new THREE.Object3D() }) {
//   const ref = useRef();
//   useEffect(() => {
//     // Ustawienie pozycji
//     for (let i = 0; i < count; i++) {
//       temp.position.set(Math.random() * 500, 2, Math.random() * 500);
//       temp.updateMatrix();
//       ref.current.setMatrixAt(i, temp.matrix);
//     }
//     // Aktualizacja instancji
//     ref.current.instanceMatrix.needsUpdate = true;
//   }, []);
//   return (
//     <instancedMesh ref={ref} args={[null, null, count]} uuid={"1234"}>
//       <boxGeometry />
//       <meshPhongMaterial color={"red"} />
//       <Line
//         color="black"
//         lineWidth={1}
//         opacity={0.5}
//         points={[
//           [-1 / 2 + 0.01, -1 / 2, 1 / 2 + 0.0005],
//           [1 / 2 - 0.01, -1 / 2, 1 / 2 + 0.0005],
//         ]}
//       />
//     </instancedMesh>
//   );
// }

function PathVisualizer({ data }) {
  const [points, setPoints] = useState([]);

  useEffect(() => {
    let points = [];
    data.forEach((item) => {
      points.push([item.startPoint[0] / 100, 2, item.startPoint[1] / 100]);
      if (item.path) {
        item.path.forEach((path) => {
          points.push([path[0] / 100, 2, path[1] / 100]);
        });
      }
    });
    setPoints(points);
  }, []);
  return (
    <>
      {points && points.length > 0 && (
        <Line
          points={points} // Array of points, Array<Vector3 | Vector2 | [number, number, number] | [number, number] | number>
          color="black" // Default
          lineWidth={2} // In pixels (default)
          // segments // If true, renders a THREE.LineSegments2. Otherwise, renders a THREE.Line2
          dashed={false} // Default
        />
      )}

      {data && data.length > 0 && (
        <>
          {data.map((item) => {
            return (
              <mesh
                position={[
                  item.startPoint[0] / 100,
                  2.01,
                  item.startPoint[1] / 100,
                ]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <Circle args={[0.5, 32]} material-color="black" />
                <Text fontSize={0.5}>{item.lp}</Text>
              </mesh>
            );
          })}
        </>
      )}
    </>
  );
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
  const [stepModal, setStepModal] = useState(false);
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
  const [blocks, setBlocks] = useState();
  const [scaleBackgroundModal, setScaleBackgroundModal] = useState(false);
  const [scaleBackground, setScaleBackground] = useState(1);
  const [scaleBackgroundMode, setScaleBackgroundMode] = useState(false);
  const [myZoom, setMyZoom] = useState(0);
  const [showLoader, setShowLoader] = useState(false);
  const zoom = useRef();
  const [zones, setZones] = useState([]);
  const [mapLoading, setMapLoading] = useState(false);
  const [advancedMenuActive, setAdvancedMenuActive] = useState(false);
  const [started2dPosition, setStarted2dPosition] = useState();
  const [helpModalActive, setHelpModalActive] = useState(false);
  const [pastedElements, setPastedElements] = useState([]);
  const [scaleModal, setScaleModal] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [mapSettingPosition, setMapSettingPosition] = useState(false);
  const [salesmanArray, setSalesmanArray] = useState([]);
  const [settingPOK, setSettingPOK] = useState(false);
  const [POKposition, setPOKposition] = useState(null);
  const [centerMap, setCenterMap] = useState([0, 0]);
  const [floorDimensions, setFloorDimensions] = useState([1, 1]);
  const [settingCameraZoom, setSettingCameraZoom] = useState(false);
  const [arrayItemsToRemove, setArrayItemsToRemove] = useState([]);
  const [arrayItemsToAdd, setArrayItemsToAdd] = useState([]);
  const [stepToBack, setStepToBack] = useState(1);

  let cameraPosition = null;
  let cameraRotation = null;
  let cameraZoom = null;

  const cameraRef = useRef();

  const mapRotation = useRef();

  appRender.current++;

  const {
    shopId,
    uids,
    editMode,
    selectedId,
    zoneId,
    reportId,
    salesmanPathId,
    salesmanId,
  } = useParams();

  const arrayUids = uids.split(",");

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

  const splitElements = (element, slices) => {
    const body = {
      shopId: shopId,
      elementToSplit: {
        uuid: element,
        parts: slices,
      },
    };
    axios
      .post(API_URL + "/VirtualStore/postElements", body)
      .then((response) => {
        const responsedElements = response.data.items;
        // delete each element:
        deleteObject(responsedElements, {
          shopId: shopId,
          objectOnCanvas: objectOnCanvas,
          setObjectOnCanvas: setObjectOnCanvas,
          setSelected: setSelected,
        });
        // add new elements:
        axios
          .get(API_URL + "/VirtualStore/getCatalogue")
          .then((response) => {
            if (response.data.status.success) {
              const data = response.data.catalogueRows;

              setCatalogueRows(response.data.catalogueRows);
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
          })
          .then(() => {});

        setTimeout(() => {
          responsedElements.forEach((item) => {
            AddItemToCanvas({
              setObjectOnCanvas,
              catalogue: catalogueRows,
              key: item.uniqueId,
              rX: item.rX,
              rY: item.rY,
              rZ: item.rZ,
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
        }, 2500);
      });
  };

  const resetElementAddress = (element) => {
    const body = {
      shopId: shopId,
      items: [
        {
          uniqueId: element.uuid,
          address: "ELEMENT",
        },
      ],
    };

    const headers = {
      "Content-Type": "application/json",
    };
    // console.log(JSON.stringify(body));
    axios
      .post(API_URL + "/VirtualStore/postElements", JSON.stringify(body), {
        headers,
      })
      .then((response) => {
        if (response.data.status.success) {
          // search object on Canvas
          const items = response.data.items;
          deleteObject(items, {
            shopId: shopId,
            objectOnCanvas: objectOnCanvas,
            setObjectOnCanvas: setObjectOnCanvas,
            setSelected: setSelected,
          });
          setTimeout(() => {
            items.forEach((item) => {
              AddItemToCanvas({
                setObjectOnCanvas,
                catalogue: catalogueRows,
                key: item.uniqueId,
                rX: item.rX,
                rY: item.rY,
                rZ: item.rZ,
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
          }, 2500);
        }
      });
  };

  const getCatalogueRows = () => {
    axios.get(API_URL + "/VirtualStore/getCatalogue").then((response) => {
      if (response.data.status.success) {
        const data = response.data.catalogueRows;

        setCatalogueRows(response.data.catalogueRows);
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
    let body;
    if (uids !== "0") {
      body = {
        mapAlso: false,
        shopId: shopId,
        zoneId: zoneId,
        uids: arrayUids,
      };
    } else {
      body = {
        shopId: shopId,
      };
    }

    let headers = {
      "Content-Type": "application/json",
    };

    let minX;
    let maxX;
    let minY;
    let maxY;

    let minX1;
    let maxX1;
    let minY2;
    let maxY2;
    let color;

    axios
      .post(API_URL + "/VirtualStore/map", JSON.stringify(body), {
        headers,
      })
      .then((response) => {
        // console.log(sceneData?.children?.length);
        if (response.data.status.success) {
          setPOKposition([response.data.pokX, response.data.pokY]);

          if (response.data.items) {
            setShopName(response.data.shopName);
            setBackgroundImage(response.data.image);
            setScaleBackground(response.data.scale);
            setBlocks(response.data.blocks);
            setZones(response.data.zones);
            cameraPosition = response.data.cameraSettings?.position;
            cameraRotation = response.data.cameraSettings?.rotation;
            cameraZoom = response.data.cameraSettings?.zoom;
            if (response.data.items && response.data.items.length > 0) {
              response.data.items.forEach((item, key) => {
                // MIN X
                if (minX) {
                  if (minX > item.x1_frame) {
                    minX = item.x1_frame;
                  }
                } else {
                  minX = item.x1_frame;
                }
                // MAX X
                if (maxX) {
                  if (maxX < item.x2_frame) {
                    maxX = item.x2_frame;
                  }
                } else {
                  maxX = item.x2_frame;
                }
                // MIN Y
                if (minY) {
                  if (minY > item.y1_frame) {
                    minY = item.y1_frame;
                  }
                } else {
                  minY = item.y1_frame;
                }
                // MAX Y
                if (maxY) {
                  if (maxY < item.y2_frame) {
                    maxY = item.y2_frame;
                  }
                } else {
                  maxY = item.y2_frame;
                }

                if (Number(selectedId) === item.uniqueId) {
                  color = "000000";
                } else {
                  color = item.color;
                }

                // if (sceneData?.children?.length === undefined) {
                AddItemToCanvas({
                  setObjectOnCanvas,
                  catalogue: catalogueRows,
                  key: item.uniqueId,
                  rX: item.rX,
                  rY: item.rY,
                  rZ: item.rZ,
                  uniqueId: item.uniqueId,
                  shapeId: item.shapeId,
                  address: item.address,
                  department: item.department,
                  shape: item.objectName,
                  color: color,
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

                if (key === response.data.items.length - 1) {
                  setTimeout(() => {
                    setMapDataLoaded(true);
                  }, 2000);
                }
                // }
              });

              // const groupedRotation = _.groupBy(
              //   response.data.items,
              //   (o, key) => o.rZ
              // );
              // const keys = Object.keys(groupedRotation);
              // let maxKeyLength = 0;
              // let maxKey;
              // keys.forEach((item) => {
              //   if (groupedRotation[item].length > maxKeyLength) {
              //     maxKeyLength = groupedRotation[item].length;
              //     maxKey = groupedRotation[item];
              //   }
              // });
              // const cameraRotation = Math.round(
              //   THREE.MathUtils.radToDeg(
              //     maxKey[0].rZ !== 0 ? maxKey[0].rZ : maxKey[0].rY
              //   )
              // );
              // mapRotation.current = cameraRotation;
            } else {
              setMapDataLoaded(true);
            }
          }
        } else {
          toast(response.data.status.message);
        }
      })
      .then(() => {
        let pointX = (minX + maxX) / 2 / 100;
        let pointY = (minY + maxY) / 2 / 100;
        setCenterMap([pointX, -1 * pointY]);
        const width = maxX - minX;
        const height = maxY - minY;
        setFloorDimensions([width / 100, (height / 100) * -1]);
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
    if (catalogueRows && catalogueRows.length > 0) {
      getMapObjects();
    }
  }, [catalogueRows]);

  useEffect(() => {}, [mapDataLoaded, allObjects]);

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

  const setMapSelected = (event) => {
    if (editMode === "2" || editMode === "1") {
      if (event.length > 0) {
        setSelected(event);
      }
    }
  };

  const setSelectedHandle = (event) => {
    if (
      editMode === "3" ||
      editMode === "2" ||
      editMode === "1" ||
      editMode === "0"
    ) {
      let copySelected = [];
      let uuidSelected = [];
      if (event.length > 0) {
        event.forEach((item) => {
          if (item.geometry.parameters && isNumber(item.uuid) && item.visible) {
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
          setShowAddressModal(true);
          setDefaultAddressModal(event[0].parent.address);
        }
      }
      setSelected(copySelected);
    }
  };

  if (active && transformControlsMode === "rotate" && rotate15degMode) {
    const roundedX = Math.round(THREE.MathUtils.radToDeg(active.rotation._x));
    const roundedY = Math.round(THREE.MathUtils.radToDeg(active.rotation._y));
    const roundedZ = Math.round(THREE.MathUtils.radToDeg(active.rotation._z));

    active.rotation._x = THREE.MathUtils.degToRad(roundedX);
    active.rotation._y = THREE.MathUtils.degToRad(roundedY);
    active.rotation._z = THREE.MathUtils.degToRad(roundedZ);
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
  }, []);

  useEffect(() => {
    if (contextMenuAction === "copyToLeft") {
      copyElementToLeft(...selected, {
        shopId: shopId,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
        sceneData: sceneData,
        step: step,
        allObjects: allObjects,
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
      });
      setContextMenuAction(null);
    }

    if (contextMenuAction === "deleteItem") {
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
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

        axios
          .post(API_URL + "/VirtualStore/postHistoryBack", body)
          .then((response) => {
            if (response.data.success) {
              // reload app
              window.location.reload();
            }
          });
      }
    }

    // DELETE OBJECTS
    if (e.keyCode === 46) {
      deleteObject(selected, {
        shopId: shopId,
        objectOnCanvas: objectOnCanvas,
        setObjectOnCanvas: setObjectOnCanvas,
        setSelected: setSelected,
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
      axios.post(API_URL + "/VirtualStore/postElements", body);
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
      axios.post(API_URL + "/VirtualStore/postPok", body).then((response) => {
        if (response.data.success) {
          setPOKposition([
            Number(POKposition[0]).toFixed(0),
            Number(POKposition[1]).toFixed(0),
          ]);
        }
      });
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
      });
      setArrayItemsToRemove([]);
      setTimeout(() => {
        setArrayItemsToAdd(copy);
      }, 2000);
    }
  }, [arrayItemsToRemove]);

  useEffect(() => {
    if (arrayItemsToAdd && arrayItemsToAdd.length > 0) {
      arrayItemsToAdd.forEach((item) => {
        AddItemToCanvas({
          setObjectOnCanvas,
          catalogue: catalogueRows,
          key: item.uniqueId,
          rX: item.rX,
          rY: item.rY,
          rZ: item.rZ,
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

  return (
    <div
      className="App"
      style={{ cursor: settingPOK ? "crosshair" : "default" }}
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
            setAddItemModalOpen={setAddItemModalOpen}
            sceneData={sceneData}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
          />
          <EditButton editMode={editMode} shopId={shopId} />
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
          <TopBar shopname={shopName} zones={zones} />
        </>
      )}

      {editMode === "3" || editMode === "2" ? (
        <>
          <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
          <LeftMenuComponent
            leftMenuOpened={leftMenuOpened}
            setLeftMenuOpened={setLeftMenuOpened}
            setAddItemModalOpen={setAddItemModalOpen}
            sceneData={sceneData}
            setFilterModal={setFilterModal}
            setDataType={setDataType}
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
            view2D={view2D}
            setView2D={setView2D}
            controlsRef={controlsRef}
            sceneData={sceneData}
            setTransformControlsMode={setTransformControlsMode}
            transformControlsMode={transformControlsMode}
            activeItem={active}
            itemEdited={itemEdited}
            setItemEdited={setItemEdited}
            rotate15degMode={rotate15degMode}
            setRotate15degMode={setRotate15degMode}
            setAddItemModalOpen={setAddItemModalOpen}
            stepModal={stepModal}
            setStepModal={setStepModal}
            step={step}
            setShowGrid={setShowGrid}
            showGrid={showGrid}
            setShowLoader={setShowLoader}
            setBackgroundImage={setBackgroundImage}
            setScaleBackground={setScaleBackground}
            scaleBackground={scaleBackground}
            setMapDataLoaded={setMapDataLoaded}
            setMapLoading={setMapLoading}
            setHelpModalActive={setHelpModalActive}
            setScaleModal={setScaleModal}
            setSettingPOK={setSettingPOK}
            settingPOK={settingPOK}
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

          <ToastContainer position="top-right" autoClose={2500} />

          {showAddressModal ? (
            <SetAddressModal
              selected={selected}
              setShowAddressModal={setShowAddressModal}
              defaultValue={defaultAddressModal}
              shopId={shopId}
              step={step}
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
              setCatalogueRows={setCatalogueRows}
            />
          ) : (
            ""
          )}

          {changeAddressModal ? (
            <ChangeAddressModal
              setChangeAddressModal={setChangeAddressModal}
              shopId={shopId}
              setSelected={setSelected}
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
          // frameloop="demand"
        >
          {settingPOK ? (
            <GetClickedCoords
              setPOKposition={setPOKposition}
              settingPOK={settingPOK}
            />
          ) : (
            ""
          )}

          <PerspectiveCamera
            ref={cameraRef}
            makeDefault
            position={[centerMap[0], 50, centerMap[1]]}
            rotation={[0, 0, 0]}
          />
          <MapControls
            // zoomSpeed={3}
            makeDefault
            ref={controlsRef}
            enableDamping={false}
            // enableRotate={!view2D}
            minZoom={10}
            maxPolarAngle={Math.PI / 2}
            target={[centerMap[0], 0, centerMap[1] - 0.01]}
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
          {/* <GizmoViewport /> */}
          {/* <Stats className="own-stats" /> */}
          {/* {salesman && mapDataLoaded ? (
            <TravelingSalesman
              sceneData={sceneData}
              salesmanArray={salesmanArray}
              setSalesmanArray={setSalesmanArray}
            />
          ) : (
            ""
          )} */}

          <Floor floorDimensions={floorDimensions} centerMap={centerMap} />
          <Stats />
          <Path />
          {/* <Label /> */}
          {POKposition && POKposition[0] ? <POK position={POKposition} /> : ""}
        </Canvas>
      </Suspense>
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
              setAddItemModalOpen={setAddItemModalOpen}
              transformControlsMode={transformControlsMode}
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

      {editMode !== "0" && (
        <RightAdvancedMenu
          advancedMenuActive={advancedMenuActive}
          selected={selected}
          setContextMenuAction={setContextMenuAction}
          objectOnCanvas={objectOnCanvas}
          setObjectOnCanvas={setObjectOnCanvas}
          setSelected={setSelected}
          allObjects={allObjects}
          setArrayItemsToRemove={setArrayItemsToRemove}
          setArrayItemsToAdd={setArrayItemsToAdd}
          splitElements={splitElements}
          resetElementAddress={resetElementAddress}
        />
      )}
      {filterModal && (
        <FilterModal
          filterModal={filterModal}
          setFilterModal={setFilterModal}
        />
      )}
    </div>
  );
};

export default App;
