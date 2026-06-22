import {
    Avatar,
    Box,
    Divider,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography
} from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import { Link as RouterLink, useLocation } from "react-router-dom";

import { getStoredUser, hasPermission, isSuperAdmin } from "../utils/auth";

const navItems = [
    {
        label: "Dashboard",
        path: "/",
        icon: DashboardOutlinedIcon
    },
    {
        label: "Users",
        path: "/users",
        permission: "user.view",
        icon: GroupOutlinedIcon
    },
    {
        label: "Roles",
        path: "/roles",
        permission: "role.view",
        icon: SecurityOutlinedIcon
    },
    {
        label: "Permissions",
        path: "/permissions",
        permission: "permission.view",
        icon: VpnKeyOutlinedIcon
    },
    {
        label: "Role rules",
        path: "/role-can-create",
        superAdminOnly: true,
        icon: SwapHorizIcon
    },
    {
        label: "Profile",
        path: "/profile",
        icon: PersonOutlinedIcon
    }
];

export default function SidebarNav({ onNavigate }) {
    const location = useLocation();
    const user = getStoredUser();

    const visibleNav = navItems.filter((item) => {
        if (item.superAdminOnly) {
            return isSuperAdmin();
        }

        if (item.path === "/profile") {
            return true;
        }

        return !item.permission || hasPermission(item.permission);
    });

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
        : "?";

    const handleNavClick = () => {
        onNavigate?.();
    };

    const isNavSelected = (itemPath, currentPath) => {
        if (itemPath === "/") {
            return currentPath === "/";
        }

        return (
            currentPath === itemPath ||
            currentPath.startsWith(`${itemPath}/`)
        );
    };

    return (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                bgcolor: "#0f172a",
                color: "#94a3b8"
            }}
        >
            <Box sx={{ px: 2.5, py: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            background:
                                "linear-gradient(135deg, #6366f1, #8b5cf6)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff"
                        }}
                    >
                        <ShieldOutlinedIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Typography
                        variant="h6"
                        sx={{ color: "#f8fafc", fontSize: "1rem" }}
                    >
                        RBAC Admin
                    </Typography>
                </Box>
            </Box>

            <Typography
                variant="caption"
                sx={{
                    px: 3,
                    pb: 1,
                    color: "#475569",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    fontSize: "0.65rem"
                }}
            >
                Menu
            </Typography>

            <List sx={{ px: 1.5, flex: 1 }}>
                {visibleNav.map((item) => {
                    const Icon = item.icon;
                    const selected = isNavSelected(
                        item.path,
                        location.pathname
                    );

                    return (
                        <ListItemButton
                            key={item.path}
                            component={RouterLink}
                            to={item.path}
                            selected={selected}
                            onClick={handleNavClick}
                            sx={{
                                borderRadius: 2,
                                mb: 0.5,
                                color: selected ? "#fff" : "#94a3b8",
                                "&.Mui-selected": {
                                    bgcolor: "rgba(99, 102, 241, 0.2)",
                                    color: "#fff",
                                    "&:hover": {
                                        bgcolor: "rgba(99, 102, 241, 0.28)"
                                    },
                                    "& .MuiListItemIcon-root": {
                                        color: "#a5b4fc"
                                    }
                                },
                                "&:hover": {
                                    bgcolor: "rgba(255,255,255,0.05)",
                                    color: "#e2e8f0"
                                }
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 40,
                                    color: selected ? "#a5b4fc" : "#64748b"
                                }}
                            >
                                <Icon sx={{ fontSize: 20 }} />
                            </ListItemIcon>
                            <ListItemText
                                primary={item.label}
                                primaryTypographyProps={{
                                    fontSize: "0.875rem",
                                    fontWeight: selected ? 600 : 500
                                }}
                            />
                        </ListItemButton>
                    );
                })}
            </List>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)", mx: 2 }} />

                <Box sx={{ p: 2 }}>
                    <Box
                        component={RouterLink}
                        to="/profile"
                        onClick={handleNavClick}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: "rgba(255,255,255,0.04)",
                            textDecoration: "none",
                            color: "inherit",
                            "&:hover": {
                                bgcolor: "rgba(255,255,255,0.08)"
                            }
                        }}
                    >
                    <Avatar
                        sx={{
                            width: 36,
                            height: 36,
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            background:
                                "linear-gradient(135deg, #6366f1, #8b5cf6)"
                        }}
                    >
                        {initials}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="body2"
                            noWrap
                            sx={{ color: "#f1f5f9", fontWeight: 600 }}
                        >
                            {user?.name || "User"}
                        </Typography>
                        <Typography
                            variant="caption"
                            noWrap
                            sx={{ color: "#64748b" }}
                        >
                            {user?.role || "Member"}
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export function SidebarLogoutButton({ onLogout }) {
    return (
        <Box sx={{ px: 2, pb: 2, bgcolor: "#0f172a" }}>
            <ListItemButton
                onClick={onLogout}
                sx={{
                    borderRadius: 2,
                    color: "#94a3b8",
                    border: "1px solid rgba(255,255,255,0.08)",
                    "&:hover": {
                        bgcolor: "rgba(248,113,113,0.1)",
                        color: "#f87171"
                    }
                }}
            >
                <ListItemIcon sx={{ minWidth: 40, color: "inherit" }}>
                    <LogoutOutlinedIcon sx={{ fontSize: 20 }} />
                </ListItemIcon>
                <ListItemText
                    primary="Logout"
                    primaryTypographyProps={{
                        fontSize: "0.875rem",
                        fontWeight: 500
                    }}
                />
            </ListItemButton>
        </Box>
    );
}
