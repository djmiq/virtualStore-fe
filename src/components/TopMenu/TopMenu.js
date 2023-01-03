import './TopMenu.scss';
import { BiMove, BiRotateLeft, BiCrop, BiCopy, BiSave } from 'react-icons/bi';
import { GiWireframeGlobe } from 'react-icons/gi';

export const TopMenu = (props) => {
    const { setTransformControlsMode, transformControlsMode, objectOnCanvas} = props;
    const sendConfigToAPI = async () => {
        await console.log(objectOnCanvas);
    }
    return (
        <div className="top-menu-container">
            <div className={`item ${transformControlsMode === 'translate' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('translate')}><BiMove /></div>
            <div className={`item ${transformControlsMode === 'rotate' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('rotate')}><BiRotateLeft /></div>
            <div className={`item separator ${transformControlsMode === 'scale' ? 'active':'disabled'}`} onClick={()=>setTransformControlsMode('scale')}><BiCrop /></div>
            <div className={`item disabled`} onClick={()=>console.log('kopiuj element')}><BiCopy /></div>
            <div className={`item active`} onClick={()=>sendConfigToAPI()}><BiSave /></div>
        </div>
    )
}