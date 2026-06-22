import { ThemeProvider } from "@mui/material";
import { CssBaseline } from "@mui/material";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ProtectedRoute, { GuestRoute } from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import DashboardHome from "./pages/DashboardHome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EditUser from "./pages/EditUser";
import EditRole from "./pages/EditRole";
import Profile from "./pages/Profile";
import Permissions from "./pages/Permissions";
import RoleCanCreate from "./pages/RoleCanCreate";
import Roles from "./pages/Roles";
import Users from "./pages/Users";
import theme from "./theme";

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Routes>
                <Route
                    path="/login"
                    element={
                        <GuestRoute>
                            <Login />
                        </GuestRoute>
                    }
                />
                <Route
                    path="/register"
                    element={
                        <GuestRoute>
                            <Register />
                        </GuestRoute>
                    }
                />
                <Route
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<DashboardHome />} />
                    <Route path="users" element={<Users />} />
                    <Route path="users/new" element={<EditUser />} />
                    <Route path="users/:id/edit" element={<EditUser />} />
                    <Route path="roles" element={<Roles />} />
                    <Route path="roles/new" element={<EditRole />} />
                    <Route path="roles/:id/edit" element={<EditRole />} />
                    <Route path="permissions" element={<Permissions />} />
                    <Route path="profile" element={<Profile />} />
                    <Route
                        path="role-can-create"
                        element={<RoleCanCreate />}
                    />
                </Route>
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                toastStyle={{
                    borderRadius: 10,
                    fontFamily: '"Plus Jakarta Sans", sans-serif'
                }}
            />
        </ThemeProvider>
    );
}

export default App;
