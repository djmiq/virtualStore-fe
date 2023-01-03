import './LeftMenuComponent.scss';
import { RiCloseCircleLine } from 'react-icons/ri';
import { GrChapterAdd } from 'react-icons/gr';

export const LeftMenuComponent = (props) => {
    const {leftMenuOpened, setLeftMenuOpened, setAddItemModalOpen} = props;

    const addItemMenuHandler = () => {
        setAddItemModalOpen(true);
        setLeftMenuOpened(false);
    }
    return (            
        <div className={`left-menu-container ${leftMenuOpened?'left-showMenu':'left-hideMenu'}`}>
            <div className="modal-content">
                <div className='top-menu-content'><RiCloseCircleLine onClick={()=>{setLeftMenuOpened(false)}} /></div>
                <div className='left-menu-main-content'>
                    <div className='menu-item' onClick={()=>addItemMenuHandler()}><GrChapterAdd />DODAJ ELEMENT</div>
                </div>
                <div>{/*bottom*/}</div>
            </div>
        </div>
    )
}