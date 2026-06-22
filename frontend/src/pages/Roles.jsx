import {
    Alert,
    Box,
    Button,
    Chip,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { toast } from "react-toastify";

import DataCard from "../components/DataCard";
import EmptyState from "../components/EmptyState";
import MobileRecordCard, {
    DesktopTableContainer,
    MobileListContainer
} from "../components/MobileRecordCard";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import api from "../services/api";
import { hasPermission } from "../utils/auth";

function RoleActions({ role, onDelete }) {
    return (
        <Box sx={{ display: "flex", gap: 0.5 }}>
            {hasPermission("role.update") && (
                <Tooltip title="Edit role">
                    <IconButton
                        component={RouterLink}
                        to={`/roles/${role.id}/edit`}
                        size="small"
                        sx={{
                            color: "#6366f1",
                            bgcolor: "#eef2ff",
                            "&:hover": { bgcolor: "#e0e7ff" }
                        }}
                    >
                        <EditOutlinedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                </Tooltip>
            )}
            {hasPermission("role.delete") && (
                <Tooltip title="Delete role">
                    <IconButton
                        size="small"
                        onClick={() => onDelete(role)}
                        sx={{
                            color: "#ef4444",
                            bgcolor: "#fef2f2",
                            "&:hover": { bgcolor: "#fee2e2" }
                        }}
                    >
                        <DeleteOutlinedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                </Tooltip>
            )}
        </Box>
    );
}

export default function Roles() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadRoles();
    }, []);

    const loadRoles = async () => {
        setLoading(true);
        setError("");

        try {
            const res = await api.get("/roles");
            setRows(res.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load roles."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (role) => {
        const confirmed = window.confirm(
            `Delete role "${role.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/roles/${role.id}`);
            toast.success("Role deleted successfully");
            loadRoles();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                    "Failed to delete role."
            );
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    const canManage =
        hasPermission("role.update") || hasPermission("role.delete");

    return (
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
            <PageHeader
                title="Roles"
                subtitle="Manage roles and their permission assignments"
                action={
                    hasPermission("role.create") && (
                        <Button
                            component={RouterLink}
                            to="/roles/new"
                            variant="contained"
                            startIcon={<AddIcon />}
                        >
                            Create Role
                        </Button>
                    )
                }
            />

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <DataCard>
                {rows.length === 0 ? (
                    <EmptyState
                        icon={<SecurityOutlinedIcon />}
                        title="No roles found"
                        description="Create your first role to get started."
                    />
                ) : (
                    <>
                        <MobileListContainer>
                            {rows.map((role) => (
                                <MobileRecordCard
                                    key={role.id}
                                    title={role.name}
                                    meta={`ID #${role.id}`}
                                    chips={
                                        role.permissions?.length
                                            ? role.permissions.map((p) => (
                                                  <Chip
                                                      key={p.id}
                                                      label={p.name}
                                                      size="small"
                                                      variant="filled"
                                                  />
                                              ))
                                            : [
                                                  <Chip
                                                      key="none"
                                                      label="No permissions"
                                                      size="small"
                                                      variant="outlined"
                                                  />
                                              ]
                                    }
                                    actions={
                                        canManage ? (
                                            <RoleActions
                                                role={role}
                                                onDelete={handleDelete}
                                            />
                                        ) : null
                                    }
                                />
                            ))}
                        </MobileListContainer>

                        <DesktopTableContainer>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Role</TableCell>
                                            <TableCell>Permissions</TableCell>
                                            {canManage && (
                                                <TableCell align="right">
                                                    Actions
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {rows.map((role) => (
                                            <TableRow key={role.id}>
                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            fontWeight: 600,
                                                            color: "#0f172a",
                                                            fontSize: "0.875rem"
                                                        }}
                                                    >
                                                        {role.name}
                                                    </Box>
                                                    <Box
                                                        sx={{
                                                            color: "#94a3b8",
                                                            fontSize: "0.75rem"
                                                        }}
                                                    >
                                                        ID #{role.id}
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            flexWrap: "wrap",
                                                            gap: 0.75
                                                        }}
                                                    >
                                                        {role.permissions
                                                            ?.length ? (
                                                            role.permissions.map(
                                                                (p) => (
                                                                    <Chip
                                                                        key={
                                                                            p.id
                                                                        }
                                                                        label={
                                                                            p.name
                                                                        }
                                                                        size="small"
                                                                        variant="filled"
                                                                    />
                                                                )
                                                            )
                                                        ) : (
                                                            <Box
                                                                sx={{
                                                                    color: "#94a3b8",
                                                                    fontSize:
                                                                        "0.875rem"
                                                                }}
                                                            >
                                                                No permissions
                                                            </Box>
                                                        )}
                                                    </Box>
                                                </TableCell>
                                                {canManage && (
                                                    <TableCell align="right">
                                                        <RoleActions
                                                            role={role}
                                                            onDelete={
                                                                handleDelete
                                                            }
                                                        />
                                                    </TableCell>
                                                )}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </DesktopTableContainer>
                    </>
                )}
            </DataCard>
        </Box>
    );
}
