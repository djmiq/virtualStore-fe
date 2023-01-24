import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.scss';
import App from './App';
import reportWebVitals from './reportWebVitals';
import {
  createHashRouter,
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";

const router = createHashRouter([
  {
    path: "/:editMode/:shopId/:uids/:selectedId",
    element: <App />,
  },
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <RouterProvider router={router} />
);

reportWebVitals();
