import {
    AppBar,
    Box,
    Drawer,
    IconButton,
    Toolbar,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import SidebarNav, { SidebarLogoutButton } from "../components/SidebarNav";
import { clearStoredUser } from "../utils/auth";

const drawerWidth = 260;

export default function Dashboard() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const logout = () => {
        localStorage.removeItem("token");
        clearStoredUser();
        navigate("/login");
    };

    const drawerContent = (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
            <SidebarLogoutButton onLogout={logout} />
        </Box>
    );

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f1f5f9" }}>
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    display: { xs: "block", md: "none" },
                    bgcolor: "#0f172a",
                    borderBottom: "1px solid rgba(255,255,255,0.08)"
                }}
            >
                <Toolbar sx={{ minHeight: 56, px: 1.5 }}>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open menu"
                        sx={{ mr: 1 }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 700, color: "#f8fafc" }}
                    >
                        RBAC Admin
                    </Typography>
                </Toolbar>
            </AppBar>

            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", md: "none" },
                    "& .MuiDrawer-paper": {
                        width: drawerWidth,
                        boxSizing: "border-box",
                        border: "none"
                    }
                }}
            >
                {drawerContent}
            </Drawer>

            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: "none", md: "block" },
                    width: drawerWidth,
                    flexShrink: 0,
                    "& .MuiDrawer-paper": {
                        width: drawerWidth,
                        boxSizing: "border-box",
                        border: "none"
                    }
                }}
            >
                {drawerContent}
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: { xs: "100%", md: `calc(100% - ${drawerWidth}px)` },
                    minWidth: 0,
                    pt: { xs: "56px", md: 0 },
                    px: { xs: 1.5, sm: 2.5, md: 4 },
                    pb: { xs: 2, sm: 3, md: 4 }
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}
