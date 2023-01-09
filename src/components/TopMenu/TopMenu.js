import './TopMenu.scss';
import { BiMove, BiRotateLeft, BiCrop, BiSave, BiMagnet } from 'react-icons/bi';
import { TbColumnInsertLeft, TbColumnInsertRight } from 'react-icons/tb';
import { MdDeleteForever } from 'react-icons/md';
import { Object } from '../Objects/Object';
import { API_URL } from '../../env';
import axios from 'axios';

export const TopMenu = (props) => {
    const { setTransformControlsMode, transformControlsMode, sceneData, activeItem, setObjectOnCanvas} = props;

    function SendConfigToAPI() {
        let body = {
            shopId: 318
        }
        let items = [];
        const scene = sceneData
        scene.children.forEach((el)=>{
            if (el.type === 'Group') {
                el.children.forEach((item)=>{
                    items.push({
                        uniqueId: item.userData.objectId,
                        shapeId: item.userData.shapeId,
                        objectName: item.shape,
                        address: item.userData.address,
                        department: item.userData.department,
                        color: item.userData.color,
                        x: Number(item.position.x*100).toFixed(0),
                        y: Number(item.position.z*100).toFixed(0),
                        w: item.geometry.parameters.width*100,
                        h: item.geometry.parameters.height*100,
                        rotation: Number(item.rotation._y * (180/Math.PI)).toFixed(0)
                    })
                })
            }
        });
        const headers = { 
            'Content-Type': 'application/json'
        };
        body.items = items;
        axios.post(API_URL+'/VirtualStore/postElements', JSON.stringify(body), {headers})
            .then(response=>{
                if (response.status === 200) {
                    props.setItemEdited(false);
                }
            }
        )
            
    }

    function setActiveItem() {
        console.log(sceneData.children);
    }

    function copyElementToLeft(element) {
        if (element) {
            console.log(element);
            if (element.rotation._y === -1.5707963267948966) {
                let newZPosition = element.position.z - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            }

            if (element.rotation._y === 1.5707963267948966) {
                let newZPosition = element.position.z + element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            }
            
            if (element.rotation._y === 0) {
                let newXPosition = element.position.x - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[newXPosition,0.9,element.position.z]} />], setActiveItem())
            }

            if (element.rotation._y === 4.579669976578771e-16) {
                let newXPosition = element.position.x - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[newXPosition,0.9,element.position.z]} />])
            }

            if (element.rotation._y === -1.2246467991473532e-16) {
                let newXPosition = element.position.x + element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[newXPosition,0.9,element.position.z]} />])
            }
            
        }
    }

    function copyElementToRight(element) {
        if (element) {
            if (element.rotation._y === 0) {
                let newXPosition = element.position.x + element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[newXPosition,0.9,element.position.z]} />])
            }

            if (element.rotation._y === 4.579669976578771e-16) {
                let newXPosition = element.position.x - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[newXPosition,0.9,element.position.z]} />])
            }

            if (element.rotation._y === -1.5707963267948966) {
                let newZPosition = element.position.z + element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            }

            if (element.rotation._y === 1.5707963267948966) {
                let newZPosition = element.position.z - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            }
        }
    }

    function deleteObject(element) {
        
    }

    return (
        <div className="top-menu-container">
            <div className={`item ${transformControlsMode === 'translate' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('translate')}><BiMove /></div>
            <div className={`item ${transformControlsMode === 'rotate' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('rotate')}><BiRotateLeft /></div>
            <div className={`item separator ${transformControlsMode === 'scale' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('scale')}><BiCrop /></div>
            <div className={`item ${activeItem?'active':'disabled'}`} onClick={()=>copyElementToLeft(activeItem)}><TbColumnInsertLeft /></div>
            <div className={`item ${activeItem?'active':'disabled'}`} onClick={()=>copyElementToRight(activeItem)}><TbColumnInsertRight /></div>
            <div className={`item ${activeItem?'active':'disabled'} separator`} onClick={()=>deleteObject(activeItem)}><MdDeleteForever /></div>
            <div className={`item ${activeItem?'active':'disabled'} separator`} onClick={()=>console.log('magnet')}><BiMagnet /></div>
            <div className={`item ${props.itemEdited?'active' : 'disabled'}`} onClick={()=>SendConfigToAPI()}><BiSave /></div>
        </div>
    )
}