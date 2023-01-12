import './TopMenu.scss';
import { BiMove, BiRotateLeft, BiCrop, BiSave, BiMagnet } from 'react-icons/bi';
import { TbColumnInsertLeft, TbColumnInsertRight } from 'react-icons/tb';
import { BsBadge3D } from 'react-icons/bs';
import { MdDeleteForever } from 'react-icons/md';
import { Object } from '../Objects/Object';
import { AddItemToCanvas } from '../models/AddItemToCanvas';
import { API_URL } from '../../env';
import axios from 'axios';

export const TopMenu = (props) => {
    const { setTransformControlsMode, transformControlsMode, sceneData, activeItem, setObjectOnCanvas, objectOnCanvas, setSelected, view2D, setView2D, controlsRef} = props;

    function SendConfigToAPI() {
        let body = {
            shopId: 318
        }
        let items = [];
        const scene = sceneData
        scene.children[0].children.forEach((el)=>{
            if (el.type === 'Group') {
                el.children.forEach((item)=>{
                    let rotation;

                    if (item.rotation._x > 0 || item.rotation._x < 0) {
                        rotation = (item.rotation._x * (180/Math.PI)).toFixed(0);
                    } else {
                        rotation = (item.rotation._y * (180/Math.PI)).toFixed(0);
                    }

                    items.push({
                        uniqueId: item.uuid,
                        shapeId: item.userData.shapeId,
                        objectName: item.shape,
                        address: item.userData.address,
                        department: item.userData.department,
                        color: item.userData.color,
                        x: Math.round(Number(item.position.x*100)),
                        y: Math.round(Number(item.position.z*100)),
                        w: item.geometry.parameters.width*100,
                        h: item.geometry.parameters.height*100,
                        rotation: rotation
                    })
                })
            }
        });
        const headers = { 
            'Access-Control-Allow-Origin': '*',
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

    const newCopiedElement = (element, direction, x, y) => {
        let body = {
            shopId: '518',
            items: 
            [
                {
                    uniqueId: element.uuid,
                    shapeId: element.shapeId,
                    address: element.address,
                    objectName: element.shape,
                    color: element.color,
                    x: Math.round(x*100),
                    y: Math.round(y*100),
                    w: element.geometry.parameters.width*100,
                    h: element.geometry.parameters.height*100,
                    addDirection: direction
                }
            ]
        };
        const headers = {
            'Content-Type': 'application/json'
        };
        axios.post(API_URL + '/VirtualStore/newElement', JSON.stringify(body), {headers})
            .then((response)=>{
                response.data.items.forEach((item)=>{
                    AddItemToCanvas({
                        setObjectOnCanvas, 
                        key: item.uniqueId, 
                        rotation: item.rotation * (Math.PI/180), 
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
    }

    function copyElementToLeft(element) {
        if (element) {
            if (element.rotation._y === 0) {
                let newXPosition = element.position.x - element.geometry.parameters.width;
                newCopiedElement(element, 'left', newXPosition, element.position.z);
            }

            // if (element.rotation._y === -1.5707963267948966) {
            //     let newZPosition = element.position.z - element.geometry.parameters.width;
            //     setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            // }

            // if (element.rotation._y === 1.5707963267948966) {
            //     let newZPosition = element.position.z + element.geometry.parameters.width;
            //     setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            // }
            
            // if (element.rotation._y === 4.579669976578771e-16) {
            //     let newXPosition = element.position.x - element.geometry.parameters.width;
            //     setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[newXPosition,0.9,element.position.z]} />])
            // }

            // if (element.rotation._y === -1.2246467991473532e-16) {
            //     let newXPosition = element.position.x + element.geometry.parameters.width;
            //     setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[newXPosition,0.9,element.position.z]} />])
            // }
            
        }
    }

    function copyElementToRight(element) {
        if (element) {
            if (element.rotation._y === 0) {
                let newXPosition = element.position.x + element.geometry.parameters.width;
                newCopiedElement(element, 'right', newXPosition, element.position.z);
            }

            if (element.rotation._y === 4.579669976578771e-16) {
                let newXPosition = element.position.x - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[newXPosition,0.9,element.position.z]} />])
            }

            if (element.rotation._y === -1.5707963267948966) {
                let newZPosition = element.position.z + element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            }

            if (element.rotation._y === 1.5707963267948966) {
                let newZPosition = element.position.z - element.geometry.parameters.width;
                setObjectOnCanvas((prevState)=>[...prevState, <Object shape={element.shape} color={element.userData.color} position={[element.position.x,0.9,newZPosition]} rotation={element.rotation} />])
            }
        }
    }

    function deleteObject(element) {
        let headers = {
            'Content-Type': 'application/json'
        }
        let body = {
            shopId: 518,
            items: [
                {
                    uniqueId: element.uuid
                }
            ]
        }
        axios.post(API_URL+'/VirtualStore/deleteElements', JSON.stringify(body), {headers}).then((response)=>{
            if(response.status === 200) {
                let copyArray = objectOnCanvas
                let filteredArray = copyArray.filter((item)=>{
                    return item.key != element.uuid
                });

                setObjectOnCanvas(filteredArray);
                setSelected(0);
            }
        })
    }

    const change2DHandler = () => {
        console.log(controlsRef.current.object);
        if (view2D) {
            controlsRef.current.object.position._y = 99.99999
        } else {
            controlsRef.current.object.position._y = 45
        }
        setView2D(!view2D);
    }

    return (
        <div className="top-menu-container">
            <div className={`item ${view2D?'disabled':'active'}`} onClick={()=>change2DHandler()}><BsBadge3D /></div>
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