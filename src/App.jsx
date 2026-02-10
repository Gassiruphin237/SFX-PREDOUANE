import { Routes, Route } from "react-router-dom";
import { Login } from "./components/pages/login/Login";
import ErrorPage from "./components/pages/error/ErrorPage";
import Home from "./components/pages/home/Home";
import MainLayout from "./components/layout/MainLayout";
import Client from "./components/pages/client/Client";
import PrivateRoute from "./auth/PrivateRoute";
import { Toaster } from "@/components/ui/sonner"
import HsCode from "./components/pages/hsCode/Hscode";
import { ClientDetails } from "./components/pages/client/ClientDetails";
import { FolderList } from "./components/pages/folders/FolderList";
import { FolderDetails } from "./components/pages/folders/FolderDetails";
import { Conversion } from "./components/pages/conversion/Conversion";
import { Taux } from "./components/pages/conversion/Taux";
function App() {
  return (

    <>
      <Toaster richColors />
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            index
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/constante/client"
            element={
              <PrivateRoute>
                <Client />
              </PrivateRoute>
            }
          />
          <Route
            path="constante/client/:id"
            element={
              <PrivateRoute>
                <ClientDetails />
              </PrivateRoute>
            }
          />
           <Route
            path="dossiers"
            element={
              <PrivateRoute>
                <FolderList />
              </PrivateRoute>
            }
          />
          <Route
            path="conversions"
            element={
              <PrivateRoute>
                <Conversion />
              </PrivateRoute>
            }
          />
          <Route
            path="conversions/:id"
            element={
              <PrivateRoute>
                <Taux />
              </PrivateRoute>
            }
          />
           <Route
            path="dossiers/:id"
            element={
              <PrivateRoute>
                <FolderDetails />
              </PrivateRoute>
            }
          />



          <Route
            path="/constante/hscode"
            element={
              <PrivateRoute>
                <HsCode />
              </PrivateRoute>
            }
          />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </>
  );
}

export default App;
