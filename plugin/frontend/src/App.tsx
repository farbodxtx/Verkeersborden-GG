import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { BrowsePage } from "./pages/BrowsePage";
import { SignDetailPage } from "./pages/SignDetailPage";
import { SituationsPage } from "./pages/SituationsPage";
import { SituationDetailPage } from "./pages/SituationDetailPage";
import { QuizPage } from "./pages/QuizPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "browse", element: <BrowsePage /> },
      { path: "sign/:slug", element: <SignDetailPage /> },
      { path: "situations", element: <SituationsPage /> },
      { path: "situations/:slug", element: <SituationDetailPage /> },
      { path: "quiz", element: <QuizPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
