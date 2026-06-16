import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemText,
    Toolbar,
    Typography
} from "@mui/material";
import { Link as RouterLink, Outlet, useLocation, useNavigate } from "react-router-dom";

const drawerWidth = 240;

const navItems = [
    { label: "Dashboard", path: "/" },
    { label: "Users", path: "/users" }
];

export function DashboardHome() {
    return (
        <>
            <Typography variant="h5" fontWeight={600} gutterBottom>
                Dashboard
            </Typography>
            <Typography color="text.secondary">
                Welcome to the admin panel. Use the sidebar to manage users.
            </Typography>
        </>
    );
}

export default function Dashboard() {
    const location = useLocation();
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    "& .MuiDrawer-paper": {
                        width: drawerWidth,
                        boxSizing: "border-box"
                    }
                }}
            >
                <Toolbar>
                    <Typography variant="h6" noWrap>
                        RBAC Admin
                    </Typography>
                </Toolbar>

                <List>
                    {navItems.map((item) => (
                        <ListItemButton
                            key={item.path}
                            component={RouterLink}
                            to={item.path}
                            selected={location.pathname === item.path}
                        >
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}

                    <ListItemButton onClick={logout}>
                        <ListItemText primary="Logout" />
                    </ListItemButton>
                </List>
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    textAlign: "left"
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}
