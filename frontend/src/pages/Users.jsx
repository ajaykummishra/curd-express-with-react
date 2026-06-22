import {
    Alert,
    Box,
    Button,
    Chip,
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
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { toast } from "react-toastify";

import DataCard from "../components/DataCard";
import EmptyState from "../components/EmptyState";
import MobileRecordCard, {
    DesktopTableContainer,
    MobileListContainer
} from "../components/MobileRecordCard";
import PageBreadcrumb, { ListPageTitle } from "../components/PageBreadcrumb";
import PageLoader from "../components/PageLoader";
import TablePaginationBar from "../components/TablePaginationBar";
import api from "../services/api";
import { getStoredUser, hasPermission, isSuperAdminUser } from "../utils/auth";

function formatUserLabel(user) {
    if (!user) {
        return "—";
    }

    return user.name || user.email || "—";
}

function RoleBadge({ name }) {
    const styles = {
        "Super Admin": { bg: "#fef3c7", color: "#b45309" },
        Admin: { bg: "#dbeafe", color: "#1d4ed8" },
        User: { bg: "#dcfce7", color: "#15803d" }
    };

    const style = styles[name] || { bg: "#f1f5f9", color: "#475569" };

    return (
        <Chip
            label={name || "—"}
            size="small"
            sx={{
                bgcolor: style.bg,
                color: style.color,
                fontWeight: 600,
                fontSize: "0.75rem",
                height: 26,
                borderRadius: 1,
                mr: 0.5,
                mb: 0.5
            }}
        />
    );
}

function StatusBadge({ status }) {
    const isActive = status === "active";

    return (
        <Chip
            label={isActive ? "Active" : "Inactive"}
            size="small"
            sx={{
                bgcolor: isActive ? "#dcfce7" : "#fee2e2",
                color: isActive ? "#15803d" : "#b91c1c",
                fontWeight: 600,
                fontSize: "0.75rem",
                height: 26,
                borderRadius: 1,
                mr: 0.5
            }}
        />
    );
}

function ConfirmedBadge({ confirmed }) {
    return (
        <Chip
            label={confirmed ? "Confirmed" : "Pending"}
            size="small"
            sx={{
                bgcolor: confirmed ? "#dcfce7" : "#fef3c7",
                color: confirmed ? "#15803d" : "#b45309",
                fontWeight: 600,
                fontSize: "0.75rem",
                height: 26,
                borderRadius: 1
            }}
        />
    );
}

function UserRoles({ user }) {
    const roleList = user.roles?.length
        ? user.roles
        : user.role
          ? [user.role]
          : [];

    if (!roleList.length) {
        return (
            <Typography variant="caption" color="text.secondary">
                —
            </Typography>
        );
    }

    return (
        <Box sx={{ display: "flex", flexWrap: "wrap" }}>
            {roleList.map((role) => (
                <RoleBadge key={role.id || role.name} name={role.name} />
            ))}
        </Box>
    );
}

function UserActions({ user, onDelete }) {
    const canEdit =
        hasPermission("user.update") && !isSuperAdminUser(user);
    const canDelete =
        hasPermission("user.delete") &&
        !isSuperAdminUser(user) &&
        getStoredUser()?.id !== user.id;

    if (!canEdit && !canDelete) {
        return (
            <Typography variant="caption" color="text.secondary">
                —
            </Typography>
        );
    }

    return (
        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
            {canEdit && (
                <Tooltip title="Edit user">
                    <IconButton
                        component={RouterLink}
                        to={`/users/${user.id}/edit`}
                        size="small"
                        sx={{
                            width: 32,
                            height: 32,
                            bgcolor: "#3b82f6",
                            color: "#fff",
                            borderRadius: 1,
                            "&:hover": { bgcolor: "#2563eb" }
                        }}
                    >
                        <EditOutlinedIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                </Tooltip>
            )}
            {canDelete && (
                <Tooltip title="Delete user">
                    <IconButton
                        size="small"
                        onClick={() => onDelete(user)}
                        sx={{
                            width: 32,
                            height: 32,
                            bgcolor: "#ef4444",
                            color: "#fff",
                            borderRadius: 1,
                            "&:hover": { bgcolor: "#dc2626" }
                        }}
                    >
                        <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                </Tooltip>
            )}
        </Box>
    );
}

export default function Users() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tableLoading, setTableLoading] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 350);

        return () => clearTimeout(timer);
    }, [search]);

    const loadUsers = useCallback(async () => {
        setTableLoading(true);
        setError("");

        try {
            const res = await api.get("/users", {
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
                    "Failed to load users."
            );
        } finally {
            setLoading(false);
            setTableLoading(false);
        }
    }, [page, limit, debouncedSearch]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const handleDelete = async (user) => {
        const confirmed = window.confirm(
            `Delete user "${user.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/users/${user.id}`);
            toast.success("User deleted successfully");

            if (rows.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                loadUsers();
            }
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                    "Failed to delete user."
            );
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    return (
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
            <PageBreadcrumb
                items={[
                    { label: "Dashboard", path: "/" },
                    { label: "Users" }
                ]}
            />

            <ListPageTitle
                title="Users List"
                subtitle="Users Management"
                action={
                    hasPermission("user.create") && (
                        <Button
                            component={RouterLink}
                            to="/users/new"
                            variant="contained"
                            sx={{
                                minWidth: 44,
                                width: 44,
                                height: 44,
                                p: 0,
                                bgcolor: "#22c55e",
                                "&:hover": { bgcolor: "#16a34a" }
                            }}
                        >
                            <AddIcon />
                        </Button>
                    )
                }
            />

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <DataCard sx={{ bgcolor: "#fff" }}>
                <Box
                    sx={{
                        p: 2,
                        borderBottom: "1px solid #e2e8f0"
                    }}
                >
                    <TextField
                        fullWidth
                        size="small"
                        placeholder="Search"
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
                                        onClick={() => setSearch("")}
                                        edge="end"
                                    >
                                        <ClearIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ) : null
                        }}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                bgcolor: "#fff",
                                borderRadius: 1
                            }
                        }}
                    />
                </Box>

                {tableLoading ? (
                    <Box sx={{ p: 2 }}>
                        {Array.from({ length: 5 }).map((_, index) => (
                            <Skeleton
                                key={index}
                                height={52}
                                sx={{ mb: 1, borderRadius: 1 }}
                            />
                        ))}
                    </Box>
                ) : rows.length === 0 ? (
                    <EmptyState
                        icon={<GroupOutlinedIcon />}
                        title={
                            debouncedSearch
                                ? "No matching users"
                                : "No users found"
                        }
                        description={
                            debouncedSearch
                                ? "Try a different search term."
                                : "Create a user to get started."
                        }
                    />
                ) : (
                    <>
                        <MobileListContainer>
                            {rows.map((user) => (
                                <MobileRecordCard
                                    key={user.id}
                                    title={`#${user.id} · ${user.name}`}
                                    subtitle={user.email}
                                    meta={`Created by ${formatUserLabel(user.creator)} · Updated by ${formatUserLabel(user.updater)}`}
                                    chips={[
                                        <StatusBadge
                                            key="status"
                                            status={user.status}
                                        />,
                                        <ConfirmedBadge
                                            key="confirmed"
                                            confirmed={user.confirmed}
                                        />,
                                        ...(user.roles || []).map((role) => (
                                            <RoleBadge
                                                key={role.id}
                                                name={role.name}
                                            />
                                        ))
                                    ]}
                                    actions={
                                        <UserActions
                                            user={user}
                                            onDelete={handleDelete}
                                        />
                                    }
                                />
                            ))}
                        </MobileListContainer>

                        <DesktopTableContainer>
                            <TableContainer sx={{ overflowX: "auto" }}>
                                <Table sx={{ minWidth: 960 }}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>ID</TableCell>
                                            <TableCell>Name</TableCell>
                                            <TableCell>Email</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell>Roles</TableCell>
                                            <TableCell>Created By</TableCell>
                                            <TableCell>Updated By</TableCell>
                                            <TableCell align="right">
                                                Action
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {rows.map((user) => (
                                            <TableRow
                                                key={user.id}
                                                hover
                                                sx={{
                                                    "&:nth-of-type(even)": {
                                                        bgcolor: "#fafafa"
                                                    }
                                                }}
                                            >
                                                <TableCell
                                                    sx={{
                                                        color: "#64748b",
                                                        fontSize: "0.875rem",
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    {user.id}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography
                                                        component={
                                                            hasPermission(
                                                                "user.update"
                                                            ) &&
                                                            !isSuperAdminUser(
                                                                user
                                                            )
                                                                ? RouterLink
                                                                : "span"
                                                        }
                                                        to={
                                                            hasPermission(
                                                                "user.update"
                                                            ) &&
                                                            !isSuperAdminUser(
                                                                user
                                                            )
                                                                ? `/users/${user.id}/edit`
                                                                : undefined
                                                        }
                                                        sx={{
                                                            color: "#2563eb",
                                                            fontWeight: 500,
                                                            fontSize:
                                                                "0.875rem",
                                                            textDecoration:
                                                                "none",
                                                            "&:hover": {
                                                                textDecoration:
                                                                    hasPermission(
                                                                        "user.update"
                                                                    ) &&
                                                                    !isSuperAdminUser(
                                                                        user
                                                                    )
                                                                        ? "underline"
                                                                        : "none"
                                                            }
                                                        }}
                                                    >
                                                        {user.name}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: "#334155",
                                                        fontSize: "0.875rem"
                                                    }}
                                                >
                                                    {user.email}
                                                </TableCell>
                                                <TableCell>
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            flexWrap: "wrap"
                                                        }}
                                                    >
                                                        <StatusBadge
                                                            status={user.status}
                                                        />
                                                        <ConfirmedBadge
                                                            confirmed={
                                                                user.confirmed
                                                            }
                                                        />
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <UserRoles user={user} />
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: "#334155",
                                                        fontSize: "0.875rem",
                                                        whiteSpace: "nowrap"
                                                    }}
                                                >
                                                    {formatUserLabel(user.creator)}
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: "#334155",
                                                        fontSize: "0.875rem",
                                                        whiteSpace: "nowrap"
                                                    }}
                                                >
                                                    {formatUserLabel(user.updater)}
                                                </TableCell>
                                                <TableCell align="right">
                                                    <UserActions
                                                        user={user}
                                                        onDelete={
                                                            handleDelete
                                                        }
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </DesktopTableContainer>
                    </>
                )}

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: { xs: "stretch", sm: "center" },
                        justifyContent: "space-between",
                        gap: 2,
                        px: 2,
                        py: 1.5,
                        borderTop: "1px solid #e2e8f0",
                        bgcolor: "#fafafa"
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{ color: "#64748b", fontWeight: 500 }}
                    >
                        {pagination.total} Total
                    </Typography>

                    {pagination.total > 0 && (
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
                            limitOptions={[5, 10, 25, 50]}
                            showSummary={false}
                        />
                    )}
                </Box>
            </DataCard>
        </Box>
    );
}
