import {
    Alert,
    Box,
    Button,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import DataCard from "../components/DataCard";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import api from "../services/api";
import { isSuperAdmin } from "../utils/auth";

export default function RoleCanCreate() {
    const [rows, setRows] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [creatorRoleId, setCreatorRoleId] = useState("");
    const [creatableRoleId, setCreatableRoleId] = useState("");

    useEffect(() => {
        if (!isSuperAdmin()) {
            setLoading(false);
            return;
        }

        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [rulesRes, rolesRes] = await Promise.all([
                api.get("/role-can-create"),
                api.get("/roles")
            ]);

            setRows(rulesRes.data.data || []);
            setRoles(
                (rolesRes.data.data || []).filter(
                    (role) => role.name !== "Super Admin"
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load role creation rules."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!creatorRoleId || !creatableRoleId) {
            toast.error("Select both roles");
            return;
        }

        setSubmitting(true);

        try {
            await api.post("/role-can-create", {
                role_id: Number(creatorRoleId),
                can_create_role_id: Number(creatableRoleId)
            });

            toast.success("Rule added successfully");
            setCreatorRoleId("");
            setCreatableRoleId("");
            loadData();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                    "Failed to add rule."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (rule) => {
        const confirmed = window.confirm(
            `Remove rule: ${rule.creatorRole?.name} can create ${rule.creatableRole?.name}?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/role-can-create/${rule.id}`);
            toast.success("Rule deleted successfully");
            loadData();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                    "Failed to delete rule."
            );
        }
    };

    if (!isSuperAdmin()) {
        return (
            <Alert severity="warning">
                Only Super Admin can manage role creation rules.
            </Alert>
        );
    }

    if (loading) {
        return <PageLoader />;
    }

    return (
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
            <PageHeader
                title="Role creation rules"
                subtitle="Define which roles can create users with which roles"
            />

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <DataCard sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                    Add new rule
                </Typography>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                >
                    Example: Admin can create User, Super Admin can create
                    Admin and User
                </Typography>

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr auto"
                        },
                        gap: 2,
                        alignItems: "end"
                    }}
                >
                    <FormControl fullWidth size="small">
                        <InputLabel id="creator-role-label">
                            Creator role
                        </InputLabel>
                        <Select
                            labelId="creator-role-label"
                            label="Creator role"
                            value={creatorRoleId}
                            onChange={(e) =>
                                setCreatorRoleId(e.target.value)
                            }
                        >
                            {roles.map((role) => (
                                <MenuItem key={role.id} value={role.id}>
                                    {role.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth size="small">
                        <InputLabel id="creatable-role-label">
                            Can create role
                        </InputLabel>
                        <Select
                            labelId="creatable-role-label"
                            label="Can create role"
                            value={creatableRoleId}
                            onChange={(e) =>
                                setCreatableRoleId(e.target.value)
                            }
                        >
                            {roles
                                .filter(
                                    (role) =>
                                        String(role.id) !==
                                        String(creatorRoleId)
                                )
                                .map((role) => (
                                    <MenuItem
                                        key={role.id}
                                        value={role.id}
                                    >
                                        {role.name}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>

                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={handleCreate}
                        disabled={submitting}
                        fullWidth
                        sx={{ height: 40 }}
                    >
                        Add rule
                    </Button>
                </Box>
            </DataCard>

            <DataCard>
                <TableContainer sx={{ display: { xs: "none", md: "block" } }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Creator role</TableCell>
                                <TableCell>Can create role</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={3}>
                                        <EmptyState
                                            icon={<SwapHorizIcon />}
                                            title="No rules defined"
                                            description="Add rules to control who can create which roles."
                                        />
                                    </TableCell>
                                </TableRow>
                            ) : (
                                rows.map((rule) => (
                                    <TableRow key={rule.id}>
                                        <TableCell>
                                            {rule.creatorRole?.name}
                                        </TableCell>
                                        <TableCell>
                                            {rule.creatableRole?.name}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title="Delete rule">
                                                <IconButton
                                                    size="small"
                                                    onClick={() =>
                                                        handleDelete(rule)
                                                    }
                                                    sx={{
                                                        color: "#ef4444",
                                                        bgcolor: "#fef2f2"
                                                    }}
                                                >
                                                    <DeleteOutlinedIcon
                                                        sx={{ fontSize: 18 }}
                                                    />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Box sx={{ display: { xs: "block", md: "none" } }}>
                    {rows.length === 0 ? (
                        <EmptyState
                            icon={<SwapHorizIcon />}
                            title="No rules defined"
                            description="Add rules to control who can create which roles."
                        />
                    ) : (
                        rows.map((rule) => (
                            <Box
                                key={rule.id}
                                sx={{
                                    p: 2,
                                    borderBottom: "1px solid #f1f5f9",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 1
                                }}
                            >
                                <Box>
                                    <Typography variant="subtitle2">
                                        {rule.creatorRole?.name}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        can create{" "}
                                        {rule.creatableRole?.name}
                                    </Typography>
                                </Box>
                                <IconButton
                                    size="small"
                                    onClick={() => handleDelete(rule)}
                                    sx={{
                                        color: "#ef4444",
                                        bgcolor: "#fef2f2"
                                    }}
                                >
                                    <DeleteOutlinedIcon
                                        sx={{ fontSize: 18 }}
                                    />
                                </IconButton>
                            </Box>
                        ))
                    )}
                </Box>
            </DataCard>
        </Box>
    );
}
