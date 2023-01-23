import './App.scss';
import * as THREE from 'three';
import { Canvas, useThree} from '@react-three/fiber';
import { Plane, useTexture, Select, TransformControls, MapControls, Stats, GizmoViewport} from "@react-three/drei";
import { Suspense,  useEffect, useRef, useState } from 'react';
import { RightMenu } from './components/RightMenu/RightMenu';
import { RightMenuOpener } from './components/RightMenu/RightMenuOpener';
import { LeftMenuComponent } from './components/LeftMenu/LeftMenuComponent';
import { LeftMenuOpener } from './components/LeftMenu/LeftMenuOpener';
import { TopMenu } from './components/TopMenu/TopMenu';
import { AddNewItemModal } from './components/Modal/AddNewItem/AddNewItemModal';
import axios from 'axios';
import { API_URL, DEV_MODE } from './env';
import { AddItemToCanvas } from './components/models/AddItemToCanvas';
import { DetailWindow } from './components/DetailWindow/DetailWindow';
import { Physics, useBox, usePlane, Debug } from '@react-three/cannon';
import { FilterModal } from './components/Modal/FilterModal/FilterModal';
import { useParams } from 'react-router-dom';

function App() {
  const [rightMenuOpened, setRightMenuOpened] = useState(false);
  const [leftMenuOpened, setLeftMenuOpened] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundWidth, setBackgroundWidth] = useState(0);
  const [backgroundHeight, setBackgroundHeight] = useState(0);
  const [selected, setSelected] = useState([]);
  const [objectOnCanvas, setObjectOnCanvas] = useState([]);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [transformControlsMode, setTransformControlsMode] = useState('translate');
  const [rotate15degMode, setRotate15degMode] = useState(true);
  const [snapRotateNumber, setSnapRotateNumber] = useState();
  const [mapDataLoaded, setMapDataLoaded] = useState(false);
  const [showX, setShowX] = useState(true);
  const [showY, setShowY] = useState(true);
  const [showZ, setShowZ] = useState(true);
  const active = selected[0];
  const activeArray = selected
  const canvasRef = useRef();
  const controlsRef = useRef();
  const [sceneData, setSceneData] = useState();
  const appRender = useRef(0);
  const [ itemEdited, setItemEdited ] = useState(false);
  const [view2D, setView2D] = useState(true);
  const [filterModal, setFilterModal] = useState(null);
  const [dataType, setDataType] = useState();
  appRender.current++;

  let { shopId } = useParams();

  function TexturedPlane() {
    const texture = useTexture('./img/mapa1.jpg');    
    const material = new THREE.MeshBasicMaterial( { color: 'white', map: texture} );
    material.side = THREE.DoubleSide;  
    return (
      <Plane args={[(backgroundWidth/100)*1.03, (backgroundHeight/100)*1.03]} rotation={[-Math.PI/2, 0, 0]} material={material} />
    )
  }

  function Plane234() {
    const [ref] = usePlane(()=>({
      mass:10,
      position: [0, 0, 0],
      rotation: [-Math.PI/2, 0, 0],
      type: 'Static'
    }))
    return (
      <mesh scale={200} rotation={[-Math.PI/2, 0, 0]} receiveShadow ref={ref}>
        <planeBufferGeometry />
        <meshStandardMaterial color="red" side={THREE.DoubleSide} />
      </mesh>
    )
  }

  const Test = ()=>{
    const state = useThree();
    if (selected.length === 0 && state.scene.children) {
      state.scene.children.forEach((el)=>{
        if(el.type === 'Group') {
          let groupItems = el.children
          groupItems.forEach((mesh) => {
            mesh.material.wireframe = false
          })
        }
      })
    }
    setSceneData(state.scene);
  };

  useEffect(()=>{
    let body = {
      shopId: shopId
    }
    let headers = {
      'Content-Type': 'application/json'
    }
    if (!mapDataLoaded) {
      axios.post(API_URL+'/VirtualStore/map', JSON.stringify(body), {headers})
      .then(response=>{
        response.data.items.forEach((item)=>{
          AddItemToCanvas({
            setObjectOnCanvas, 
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
            position: [item.x/100, item.h/100/2, item.y/100]
          });        
        })
      })
      setMapDataLoaded(true);
    }
  },[mapDataLoaded])

  useEffect(() => {
    if (transformControlsMode === 'translate') {
      setShowX(true);
      setShowY(false);
      setShowZ(true);
    }
    if (transformControlsMode === 'rotate') {
      setShowX(false);
      setShowY(true);
      setShowZ(false);
    }
    if (transformControlsMode === 'scale') {
      setShowX(true);
      setShowY(false);
      setShowZ(true);
    }
  }, [transformControlsMode])

  useEffect(() => {
    if(backgroundImage) {
      let reader = new FileReader();
      reader.readAsDataURL(backgroundImage);
      reader.onload = (event) => {
        let image = new Image();
        image.src = event.target.result;
        image.onload = function() {
          setBackgroundHeight(this.height);
          setBackgroundWidth(this.width);
        }
      }
    } else {
      setBackgroundHeight(0);
      setBackgroundWidth(0);
    }

    if (selected.length > 0) {
      selected.forEach(item=>item.material.wireframe = true);
      selected[0].material.wireframe = true
      setItemEdited(true);
    }
  }, [backgroundImage, selected])

  if(itemEdited === true) {
    window.onbeforeunload = (event) => {
      event.preventDefault()
      return event.returnValue = "Nie zapisałeś zmian! Czy chcesz wyjść?";
    };
  } else {
    window.onbeforeunload = null;
  }

  const setSelectedHandle = (event) => {
    if (event[0] && event[0].geometry.parameters) {
      setSelected(prevState => [...prevState, ...event]);
      console.log(controlsRef.current.object);
    } else if (event[0] && event[0].parent.type === 'Mesh') {
      setSelected([event[0].parent]);
    } else {
      setSelected([]);
    }
  }

  if (active && transformControlsMode === 'rotate' && rotate15degMode) {
    const roundedX = Math.round(THREE.MathUtils.radToDeg(active.rotation._x))
    const roundedY = Math.round(THREE.MathUtils.radToDeg(active.rotation._y))
    const roundedZ = Math.round(THREE.MathUtils.radToDeg(active.rotation._z))

    active.rotation._x = THREE.MathUtils.degToRad(roundedX)
    active.rotation._y = THREE.MathUtils.degToRad(roundedY)
    active.rotation._z = THREE.MathUtils.degToRad(roundedZ)
  }

  useEffect(()=>{
    if (rotate15degMode) {
      setSnapRotateNumber(15);
    } else {
      setSnapRotateNumber(1);
    }
  },[rotate15degMode])

  useEffect(()=>{
    if(dataType) {
        const body = {
            "shopId": shopId,
            "dataType": dataType
          };
        const headers = {
            'Content-Type': 'application/json'
        };
        axios.post(API_URL+'/VirtualStore/getData', JSON.stringify(body), {headers})
            .then((response)=>{
                const responseData = response.data.items;
                const currentScene = sceneData.children[0].children;
                responseData.forEach((item)=>{
                    currentScene.forEach((item2)=>{
                        if (item2.children[0].uuid === item.uniqueId) {
                            item2.children[0].material.color = new THREE.Color(item.dataColor);
                            item2.children[0].material.emissive = new THREE.Color(item.dataColor);
                            item2.children[0].children[1].text = item2.children[0].address + '\n' + item.dataValue + ' ('+ item.dataPercent+'%)';
                        }
                    })
                })
            })
    }
  }, [dataType])

  // console.log('Render', appRender.current);
  return (
    <div className="App" >
      <TopMenu 
        view2D={view2D} 
        setView2D={setView2D} 
        controlsRef={controlsRef} 
        sceneData={sceneData} 
        setTransformControlsMode={setTransformControlsMode} 
        transformControlsMode={transformControlsMode} 
        activeItem={active} 
        setObjectOnCanvas={setObjectOnCanvas} 
        objectOnCanvas={objectOnCanvas} 
        setSelected={setSelected} 
        itemEdited={itemEdited} 
        setItemEdited={setItemEdited} 
        rotate15degMode={rotate15degMode}
        setRotate15degMode={setRotate15degMode} 
        activeArray={activeArray}
        setLeftMenuOpened={setLeftMenuOpened}
        setAddItemModalOpen={setAddItemModalOpen} />

      <LeftMenuOpener setLeftMenuOpened={setLeftMenuOpened} />
      <LeftMenuComponent leftMenuOpened={leftMenuOpened} setLeftMenuOpened={setLeftMenuOpened} setAddItemModalOpen={setAddItemModalOpen} sceneData={sceneData} setFilterModal={setFilterModal} setDataType={setDataType} />
      <Canvas ref={canvasRef} orthographic={true} camera={{position: [0, 100, 0], fov: 35, zoom: 50}} >
        
          <MapControls makeDefault ref={controlsRef} enableDamping={false} enableRotate={!view2D} />
            
            {active && <TransformControls space='local' showX={showX} showY={showY} showZ={showZ} object={active} mode={transformControlsMode} rotationSnap={(snapRotateNumber * Math.PI) / 180} translationSnap={0.01} />}
                <Select multiple={false} backgroundColor='red' onChange={(event)=>setSelectedHandle(event)} >
                    {[...objectOnCanvas]}
                </Select> 
                {/* <Plane234 /> */}
          <TexturedPlane />
          <ambientLight args={[0xffffff]} intensity={1} />
          <pointLight intensity={4} position={[0, 10, 1]} />
          <Test />
        
        {/* <GizmoViewport /> */}
        {/* {DEV_MODE?<Stats />:''} */}
        
      </Canvas>
      <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
      <RightMenu rightMenuOpened={rightMenuOpened} setRightMenuOpened={setRightMenuOpened} backgroundImage={backgroundImage} setBackgroundImage={setBackgroundImage}/>
      {addItemModalOpen && (<AddNewItemModal setObjectOnCanvas={setObjectOnCanvas} setAddItemModalOpen={setAddItemModalOpen} controlsRef={controlsRef} />)}
      {active && (<DetailWindow activeItem={active} setSelected={setSelected} />)}
      {filterModal&&(<FilterModal filterModal={filterModal} setFilterModal={setFilterModal} />)}
    </div>
  );
}

export default App;
