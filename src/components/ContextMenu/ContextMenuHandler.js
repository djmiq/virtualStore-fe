
export const contextMenuHandler = (event) => {
  let contextMenuObj = contextMenu;
  contextMenuObj.posX = event.pageX;
  contextMenuObj.posY = event.pageY;
  contextMenuObj.show = true;
  setContextMenu(contextMenuObj);
}