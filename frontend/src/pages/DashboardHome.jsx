import {
    Alert,
    Box,
    Button,
    Grid,
    Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import DataCard from "../components/DataCard";
import PageLoader from "../components/PageLoader";
import UserGrowthChart from "../components/UserGrowthChart";
import api from "../services/api";
import { getStoredUser, hasPermission } from "../utils/auth";

function StatCard({ label, value, icon, color, bg }) {
    return (
        <DataCard sx={{ p: 2.5, height: "100%" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Box>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                    >
                        {label}
                    </Typography>
                    <Typography variant="h4" sx={{ fontSize: { xs: "1.75rem", sm: "2.125rem" } }}>
                        {value}
                    </Typography>
                </Box>
                <Box
                    sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: bg,
                        color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                >
                    {icon}
                </Box>
            </Box>
        </DataCard>
    );
}

export default function DashboardHome() {
    const user = getStoredUser();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalRoles: 0,
        usersThisWeek: 0,
        userGrowth: []
    });

    useEffect(() => {
        if (hasPermission("user.view")) {
            loadStats();
        } else {
            setLoading(false);
        }
    }, []);

    const loadStats = async () => {
        setLoading(true);
        setError("");

        try {
            const res = await api.get("/dashboard/stats");
            setStats(res.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load dashboard stats."
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    return (
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: { xs: "stretch", sm: "center" },
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 2,
                    mb: 3
                }}
            >
                <Box>
                    <Typography
                        variant="h5"
                        gutterBottom
                        sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}
                    >
                        Welcome back
                        {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
                    </Typography>
                    <Typography color="text.secondary">
                        {hasPermission("user.view")
                            ? "Overview of users and growth over the last 30 days."
                            : "Welcome to your admin panel."}
                    </Typography>
                </Box>

                {hasPermission("user.create") && (
                    <Button
                        component={RouterLink}
                        to="/users/new"
                        variant="contained"
                        startIcon={<AddIcon />}
                        sx={{ width: { xs: "100%", sm: "auto" } }}
                    >
                        Create User
                    </Button>
                )}
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                {hasPermission("user.view") && (
                    <>
                        <Grid size={{ xs: 12, sm: hasPermission("role.view") ? 4 : 6 }}>
                            <StatCard
                                label="Total users"
                                value={stats.totalUsers}
                                icon={<GroupOutlinedIcon />}
                                color="#6366f1"
                                bg="#eef2ff"
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: hasPermission("role.view") ? 4 : 6 }}>
                            <StatCard
                                label="New this week"
                                value={stats.usersThisWeek}
                                icon={<TrendingUpIcon />}
                                color="#10b981"
                                bg="#ecfdf5"
                            />
                        </Grid>
                    </>
                )}
                {hasPermission("role.view") && (
                    <Grid size={{ xs: 12, sm: hasPermission("user.view") ? 4 : 12 }}>
                        <StatCard
                            label="Total roles"
                            value={stats.totalRoles}
                            icon={<SecurityOutlinedIcon />}
                            color="#8b5cf6"
                            bg="#f5f3ff"
                        />
                    </Grid>
                )}
            </Grid>

            {hasPermission("user.view") && (
            <DataCard sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="subtitle1" gutterBottom>
                    User growth
                </Typography>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 3 }}
                >
                    Daily new registrations and total user count
                </Typography>

                {stats.userGrowth.length === 0 ? (
                    <Typography color="text.secondary" sx={{ py: 6, textAlign: "center" }}>
                        No user data available yet.
                    </Typography>
                ) : (
                    <UserGrowthChart data={stats.userGrowth} />
                )}
            </DataCard>
            )}
        </Box>
    );
}
