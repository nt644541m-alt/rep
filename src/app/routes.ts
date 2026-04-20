import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/Layout";

const Home = lazy(() => import("./components/Home").then((m) => ({ default: m.Home })));
const Education = lazy(() =>
  import("./components/Education").then((m) => ({ default: m.Education }))
);
const Medical = lazy(() =>
  import("./components/Medical").then((m) => ({ default: m.Medical }))
);
const Dashboard = lazy(() =>
  import("./components/Dashboard").then((m) => ({ default: m.Dashboard }))
);
const Milestones = lazy(() =>
  import("./components/Milestones").then((m) => ({ default: m.Milestones }))
);
const Tracker = lazy(() =>
  import("./components/Tracker").then((m) => ({ default: m.Tracker }))
);
const Settings = lazy(() =>
  import("./components/Settings").then((m) => ({ default: m.Settings }))
);
const Admin = lazy(() => import("./components/Admin").then((m) => ({ default: m.Admin })));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "dashboard", Component: Dashboard },
      { path: "education", Component: Education },
      { path: "medical", Component: Medical },
      { path: "milestones", Component: Milestones },
      { path: "tracker", Component: Tracker },
      { path: "settings", Component: Settings },
      { path: "admin", Component: Admin },
    ],
  },
]);
