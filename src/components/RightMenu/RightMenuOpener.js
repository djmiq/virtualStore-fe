import {CgMenuRound} from 'react-icons/cg';

export const RightMenuOpener = (props) => {
    const {setRightMenuOpened} = props
    return (<div className='rightMenuTrigger'><CgMenuRound onClick={() => setRightMenuOpened(true)}/></div>)
}