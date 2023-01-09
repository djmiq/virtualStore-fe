import './AddNewItemModal.scss';
import { Object } from '../../Objects/Object';
import { API_URL } from '../../../env';
import axios from 'axios';
import { Suspense, useEffect, useState } from 'react';

export const AddNewItemModal = (props) => {
    const {orbitRef} = props;
    const [catalogueRows, setCatalogueRows] = useState([]);
    const addObjectToCanvasHandler = (element) => {
        let body = {
            shopId: '518',
            items: 
            [
                {
                    uniqueId: 0,
                    shapeId: element.shapeId,
                    objectName: element.name,
                    color: element.color,
                    x: Number(orbitRef.current.target.x*100).toFixed(0),
                    y: Number(orbitRef.current.target.z*100).toFixed(0),
                    w: element.width,
                    h: element.height,
                    rotation: 0
                }
            ]
        };

        const headers = { 
            'Content-Type': 'application/json'
        };
        axios.post(API_URL+'/VirtualStore/newElement', JSON.stringify(body), {headers})
            .then((result) => {
                result.data.items.forEach(item=>{
                    props.setObjectOnCanvas((prevState)=>[...prevState, <Object key={item.uniqueId} shapeId={item.shapeId} uniqueId={item.uniqueId} shape={item.objectName} color={item.color} rotation={item.rotation} position={[item.x/100, item.h/100/2, item.y/100]} />])
                })
            }).catch((err) => {
                console.log(err);
            });
        props.setAddItemModalOpen(false);
    }

    useEffect(()=>{
        axios.get(API_URL+'/VirtualStore/getCatalogue')
            .then(response=>{
                setCatalogueRows(response.data.catalogueRows)
            })
    }, [])

    return (
        <div className="add-new-item-modal-container">
            <Suspense fallback={<h1>Ładowanie...</h1>}>
                {catalogueRows.map((el, index)=>{
                    return <div key={index} className='item' onClick={()=>addObjectToCanvasHandler(el)}>{el.name}</div>
                })}
            </Suspense>
        </div>
    )
}