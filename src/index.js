import React from "react";
import ReactDOM from "react-dom/client";
import "./index.scss";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { createHashRouter, RouterProvider } from "react-router-dom";
import { TravelingSalesman2 } from "./components/TravelingSalesman/TravelingSalesman2";

const router = createHashRouter([
  {
    path: "/:editMode/:shopId/:zoneId/:uids/:selectedId/:reportId",
    element: <App salesman={false} />,
  },
  {
    path: "/salesman/:shopId/:pathId/:id",
    element: <TravelingSalesman2 />,
  },
  {
    path: "/salesman/:editMode/:shopId/:zoneId/:uids/:selectedId/:salesmanPathId/:salesmanId/:reportId/",
    element: <App salesman={true} />,
  },
  {
    path: "/salesman2/:editMode/:shopId/:zoneId/:uids/:selectedId/:salesmanPathId/:salesmanId/:reportId/",
    element: <App salesman={true} />,
  },
]);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<RouterProvider router={router} />);

reportWebVitals();
