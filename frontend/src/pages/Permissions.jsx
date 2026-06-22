import {
    Alert,
    Box,
    Button,
    Chip,
    Grid,
    IconButton,
    InputAdornment,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import DataCard from "../components/DataCard";
import EmptyState from "../components/EmptyState";
import MobileRecordCard, {
    DesktopTableContainer,
    MobileListContainer
} from "../components/MobileRecordCard";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import TablePaginationBar from "../components/TablePaginationBar";
import api from "../services/api";
import { hasPermission } from "../utils/auth";

function getResourceLabel(name) {
    return name.split(".")[0] || name;
}

function ResourceBadge({ name }) {
    const resource = getResourceLabel(name);

    const colors = {
        user: { bg: "#eef2ff", color: "#4338ca" },
        role: { bg: "#f5f3ff", color: "#6d28d9" },
        permission: { bg: "#ecfeff", color: "#0891b2" }
    };

    const style = colors[resource] || { bg: "#f1f5f9", color: "#475569" };

    return (
        <Chip
            label={resource}
            size="small"
            sx={{
                bgcolor: style.bg,
                color: style.color,
                fontWeight: 600,
                fontSize: "0.7rem",
                height: 22,
                mr: { xs: 0, md: 1.5 },
                textTransform: "capitalize"
            }}
        />
    );
}

export default function Permissions() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tableLoading, setTableLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues: {
            name: ""
        }
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 350);

        return () => clearTimeout(timer);
    }, [search]);

    const loadPermissions = useCallback(async () => {
        setTableLoading(true);
        setError("");

        try {
            const res = await api.get("/permissions", {
                params: {
                    page,
                    limit,
                    search: debouncedSearch || undefined
                }
            });

            setRows(res.data.data || []);
            setPagination(
                res.data.pagination || {
                    total: 0,
                    totalPages: 1
                }
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load permissions."
            );
        } finally {
            setLoading(false);
            setTableLoading(false);
        }
    }, [page, limit, debouncedSearch]);

    useEffect(() => {
        loadPermissions();
    }, [loadPermissions]);

    const onSubmit = async (values) => {
        setSubmitting(true);
        setError("");

        try {
            await api.post("/permissions", values);
            toast.success("Permission created successfully");
            reset({ name: "" });
            setPage(1);
            loadPermissions();
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Failed to create permission.";
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (permission) => {
        const confirmed = window.confirm(
            `Delete permission "${permission.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/permissions/${permission.id}`);
            toast.success("Permission deleted successfully");

            if (rows.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                loadPermissions();
            }
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                    "Failed to delete permission."
            );
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    return (
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
            <PageHeader
                title="Permissions"
                subtitle="Define and manage access rules for your roles"
            />

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <DataCard sx={{ p: 2.5 }}>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                        >
                            Total permissions
                        </Typography>
                        <Typography variant="h4">
                            {pagination.total}
                        </Typography>
                    </DataCard>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <DataCard sx={{ p: 2.5 }}>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                        >
                            Current page
                        </Typography>
                        <Typography variant="h4">
                            {page}{" "}
                            <Typography
                                component="span"
                                variant="body1"
                                color="text.secondary"
                            >
                                / {pagination.totalPages}
                            </Typography>
                        </Typography>
                    </DataCard>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <DataCard sx={{ p: 2.5 }}>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                        >
                            Showing per page
                        </Typography>
                        <Typography variant="h4">{limit}</Typography>
                    </DataCard>
                </Grid>
            </Grid>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={3}>
                {hasPermission("permission.create") && (
                    <Grid size={{ xs: 12, lg: 4 }}>
                        <DataCard sx={{ p: 3, height: "100%" }}>
                            <Typography variant="subtitle1" gutterBottom>
                                Create permission
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 2.5 }}
                            >
                                Use the format{" "}
                                <Chip
                                    label="resource.action"
                                    size="small"
                                    sx={{
                                        fontFamily: "monospace",
                                        fontSize: "0.7rem",
                                        height: 22
                                    }}
                                />{" "}
                                e.g. user.view
                            </Typography>

                            <Box
                                component="form"
                                onSubmit={handleSubmit(onSubmit)}
                                noValidate
                            >
                                <TextField
                                    fullWidth
                                    label="Permission name"
                                    placeholder="user.view"
                                    error={Boolean(errors.name)}
                                    helperText={errors.name?.message}
                                    {...register("name", {
                                        required:
                                            "Permission name is required",
                                        pattern: {
                                            value: /^[a-z]+\.[a-z]+$/,
                                            message:
                                                "Use format like resource.action"
                                        }
                                    })}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    fullWidth
                                    startIcon={<AddIcon />}
                                    sx={{ mt: 2 }}
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Creating..."
                                        : "Create permission"}
                                </Button>
                            </Box>
                        </DataCard>
                    </Grid>
                )}

                <Grid
                    size={{
                        xs: 12,
                        lg: hasPermission("permission.create") ? 8 : 12
                    }}
                >
                    <DataCard sx={{ overflow: "visible" }}>
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: {
                                    xs: "column",
                                    sm: "row"
                                },
                                alignItems: { sm: "center" },
                                justifyContent: "space-between",
                                gap: 2,
                                p: 2,
                                borderBottom: "1px solid #e2e8f0"
                            }}
                        >
                            <Typography variant="subtitle1">
                                All permissions
                            </Typography>

                            <TextField
                                size="small"
                                placeholder="Search permissions..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon
                                                sx={{
                                                    color: "#94a3b8",
                                                    fontSize: 20
                                                }}
                                            />
                                        </InputAdornment>
                                    ),
                                    endAdornment: search ? (
                                        <InputAdornment position="end">
                                            <IconButton
                                                size="small"
                                                onClick={() =>
                                                    setSearch("")
                                                }
                                                edge="end"
                                            >
                                                <ClearIcon fontSize="small" />
                                            </IconButton>
                                        </InputAdornment>
                                    ) : null
                                }}
                                sx={{
                                    minWidth: { xs: "100%", sm: 280 },
                                    "& .MuiOutlinedInput-root": {
                                        bgcolor: "#fff"
                                    }
                                }}
                            />
                        </Box>

                        {tableLoading ? (
                            <Box sx={{ p: 2 }}>
                                {Array.from({ length: 3 }).map((_, index) => (
                                    <Skeleton
                                        key={index}
                                        height={72}
                                        sx={{ mb: 1, borderRadius: 2 }}
                                    />
                                ))}
                            </Box>
                        ) : rows.length === 0 ? (
                            <EmptyState
                                icon={<VpnKeyOutlinedIcon />}
                                title={
                                    debouncedSearch
                                        ? "No matching permissions"
                                        : "No permissions found"
                                }
                                description={
                                    debouncedSearch
                                        ? "Try a different search term."
                                        : "Create your first permission to assign to roles."
                                }
                            />
                        ) : (
                            <>
                                <MobileListContainer>
                                    {rows.map((permission) => {
                                        const action =
                                            permission.name.split(".")[1] ||
                                            "—";

                                        return (
                                            <MobileRecordCard
                                                key={permission.id}
                                                title={permission.name}
                                                meta={`ID #${permission.id}`}
                                                chips={[
                                                    <ResourceBadge
                                                        key="resource"
                                                        name={permission.name}
                                                    />,
                                                    <Chip
                                                        key="action"
                                                        label={action}
                                                        size="small"
                                                        variant="outlined"
                                                        sx={{
                                                            fontFamily:
                                                                "monospace",
                                                            fontSize: "0.75rem"
                                                        }}
                                                    />
                                                ]}
                                                actions={
                                                    hasPermission(
                                                        "permission.delete"
                                                    ) ? (
                                                        <Tooltip title="Delete permission">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        permission
                                                                    )
                                                                }
                                                                sx={{
                                                                    color: "#ef4444",
                                                                    bgcolor:
                                                                        "#fef2f2",
                                                                    "&:hover": {
                                                                        bgcolor:
                                                                            "#fee2e2"
                                                                    }
                                                                }}
                                                            >
                                                                <DeleteOutlinedIcon
                                                                    sx={{
                                                                        fontSize: 18
                                                                    }}
                                                                />
                                                            </IconButton>
                                                        </Tooltip>
                                                    ) : null
                                                }
                                            />
                                        );
                                    })}
                                </MobileListContainer>

                                <DesktopTableContainer>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Permission</TableCell>
                                        <TableCell>Action</TableCell>
                                        {hasPermission(
                                            "permission.delete"
                                        ) && (
                                            <TableCell align="right">
                                                Actions
                                            </TableCell>
                                        )}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map((permission) => {
                                        const action =
                                            permission.name.split(".")[1] ||
                                            "—";

                                        return (
                                            <TableRow key={permission.id}>
                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            alignItems:
                                                                "center"
                                                        }}
                                                    >
                                                        <ResourceBadge
                                                            name={
                                                                permission.name
                                                            }
                                                        />
                                                        <Box
                                                            sx={{
                                                                fontWeight: 600,
                                                                fontFamily:
                                                                    "monospace",
                                                                fontSize:
                                                                    "0.875rem",
                                                                color: "#0f172a"
                                                            }}
                                                        >
                                                            {permission.name}
                                                        </Box>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={action}
                                                        size="small"
                                                        variant="outlined"
                                                        sx={{
                                                            fontFamily:
                                                                "monospace",
                                                            fontSize: "0.75rem",
                                                            borderColor:
                                                                "#e2e8f0"
                                                        }}
                                                    />
                                                </TableCell>
                                                {hasPermission(
                                                    "permission.delete"
                                                ) && (
                                                    <TableCell align="right">
                                                        <Tooltip title="Delete permission">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        permission
                                                                    )
                                                                }
                                                                sx={{
                                                                    color: "#ef4444",
                                                                    bgcolor:
                                                                        "#fef2f2",
                                                                    "&:hover": {
                                                                        bgcolor:
                                                                            "#fee2e2"
                                                                    }
                                                                }}
                                                            >
                                                                <DeleteOutlinedIcon
                                                                    sx={{
                                                                        fontSize: 18
                                                                    }}
                                                                />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </TableCell>
                                                )}
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                                </DesktopTableContainer>
                            </>
                        )}

                        <TablePaginationBar
                            page={page}
                            limit={limit}
                            total={pagination.total}
                            totalPages={pagination.totalPages}
                            onPageChange={setPage}
                            onLimitChange={(value) => {
                                setLimit(value);
                                setPage(1);
                            }}
                        />
                    </DataCard>
                </Grid>
            </Grid>
        </Box>
    );
}
