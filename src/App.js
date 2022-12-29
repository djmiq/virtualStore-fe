import './App.scss';
import * as THREE from 'three';
import { Canvas} from '@react-three/fiber';
import { Stats, GizmoHelper, GizmoViewport, OrbitControls, Grid, Plane, Sphere, useTexture} from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from 'react';
import { RightMenu } from './components/RightMenu/RightMenu';
import { RightMenuOpener } from './components/RightMenu/RightMenuOpener';
import img from '../src/logo512.png';

function App() {
  const [rightMenuOpened, setRightMenuOpened] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundWidth, setBackgroundWidth] = useState(0);
  const [backgroundHeight, setBackgroundHeight] = useState(0);

  function TexturedPlane() {
    const texture = useTexture('./img/mapa1.jpg');    
    const material = new THREE.MeshBasicMaterial( { map: texture } );
    material.side = THREE.DoubleSide;  
    return (
      <Plane args={[(backgroundWidth/100)*1.15, (backgroundHeight/100)*1.15]} rotation={[-Math.PI/2, 0, 0]} material={material} />
    )
  }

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
  }, [backgroundImage])

  return (
    <div className="App">
      <Canvas orthographic={false} camera={{position: [0, 200, 0], fov: 35}}>

        {/* <Grid args={[((backgroundWidth/100)*1.15)+10, ((backgroundHeight/100)*1.15)+10]} /> */}
        <Suspense>
          <TexturedPlane />
        </Suspense>
        <OrbitControls />
        <ambientLight args={[0xffffff]} intensity={2} />
        <directionalLight position={[1, 4, 5]} intensity={0.5} />
        <Stats showPanel={1} className="stats" />

        <GizmoHelper
          alignment="bottom-left"
          margin={[50, 60]} >
          <GizmoViewport axisColors={['red', 'green', 'blue']} labelColor="white" />
        </GizmoHelper>
      </Canvas>
      <RightMenuOpener setRightMenuOpened={setRightMenuOpened} />
      <RightMenu rightMenuOpened={rightMenuOpened} setRightMenuOpened={setRightMenuOpened} backgroundImage={backgroundImage} setBackgroundImage={setBackgroundImage}/>
    </div>
  );
}

export default App;
