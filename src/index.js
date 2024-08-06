import React from "react";
import ReactDOM from "react-dom/client";
import "./index.scss";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { createHashRouter, RouterProvider } from "react-router-dom";

const router = createHashRouter([
  {
    path: "/:editMode/:shopId/:zoneId/:uids/:selectedId/:reportId",
    element: <App salesman={false} />,
  },
  {
    path: "/salesman/:shopId/:zoneId/:salesmanMarketplaceId/:salesmanPathId/:additionalParam?",
    element: <App salesman={true} />,
  },
  {
    path: "/report",
    element: <App salesman={false} />,
  },
]);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<RouterProvider router={router} />);

reportWebVitals();
