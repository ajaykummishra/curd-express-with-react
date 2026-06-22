import {
    Alert,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Grid,
    Paper,
    TextField,
    Typography
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import FormCard from "../components/FormCard";
import PageLoader from "../components/PageLoader";
import api from "../services/api";
import { SUPER_ADMIN_ROLE } from "../constants/roles";
import { hasPermission } from "../utils/auth";

export default function EditRole() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isCreate = !id;

    const [loading, setLoading] = useState(!isCreate);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [permissions, setPermissions] = useState([]);
    const [selectedPermissionIds, setSelectedPermissionIds] = useState([]);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);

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
        const requiredPermission = isCreate
            ? "role.create"
            : "role.update";

        if (!hasPermission(requiredPermission)) {
            navigate("/roles", { replace: true });
            return;
        }

        loadData();
    }, [id, isCreate, navigate]);

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const permissionsRes = await api.get("/permissions/all");
            setPermissions(permissionsRes.data.data || []);

            if (isCreate) {
                reset({ name: "" });
                setSelectedPermissionIds([]);
                return;
            }

            const roleRes = await api.get(`/roles/${id}`);
            const role = roleRes.data.data;

            reset({ name: role.name });
            setIsSuperAdmin(role.name === SUPER_ADMIN_ROLE);
            setSelectedPermissionIds(
                role.permissions?.map((p) => p.id) || []
            );
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Failed to load role.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const togglePermission = (permissionId) => {
        setSelectedPermissionIds((current) =>
            current.includes(permissionId)
                ? current.filter((pid) => pid !== permissionId)
                : [...current, permissionId]
        );
    };

    const onSubmit = async (values) => {
        setSubmitting(true);
        setError("");

        const payload = {
            name: values.name,
            permission_ids: selectedPermissionIds
        };

        try {
            if (isCreate) {
                await api.post("/roles", payload);
                toast.success("Role created successfully");
            } else {
                await api.put(`/roles/${id}`, payload);
                toast.success("Role updated successfully");
            }

            navigate("/roles");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                `Failed to ${isCreate ? "create" : "update"} role.`;
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    return (
        <Box>
            <Button
                component={RouterLink}
                to="/roles"
                startIcon={<ArrowBackIcon />}
                sx={{ mb: 2, color: "text.secondary" }}
            >
                Back to roles
            </Button>

            <FormCard
                title={isCreate ? "Create Role" : "Edit Role"}
                subtitle={
                    isCreate
                        ? "Define a new role and select its permissions"
                        : "Update role name and permission assignments"
                }
                maxWidth={720}
            >
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {isSuperAdmin && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                        Super Admin has all permissions by default.
                        Permission assignments cannot be changed for this
                        role.
                    </Alert>
                )}

                <Box
                    component="form"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <TextField
                        fullWidth
                        label="Role name"
                        error={Boolean(errors.name)}
                        helperText={errors.name?.message}
                        sx={{ mb: 3 }}
                        {...register("name", {
                            required: "Role name is required",
                            minLength: {
                                value: 2,
                                message:
                                    "Role name must be at least 2 characters"
                            }
                        })}
                    />

                    <Typography variant="subtitle1" sx={{ mb: 2 }}>
                        Permissions
                        {!isSuperAdmin && (
                            <Typography
                                component="span"
                                variant="body2"
                                color="text.secondary"
                                sx={{ ml: 1 }}
                            >
                                ({selectedPermissionIds.length} selected)
                            </Typography>
                        )}
                    </Typography>

                    {permissions.length === 0 ? (
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                bgcolor: "#f8fafc",
                                textAlign: "center"
                            }}
                        >
                            <Typography color="text.secondary">
                                No permissions available. Create permissions
                                first.
                            </Typography>
                        </Paper>
                    ) : (
                        <Grid container spacing={1.5}>
                            {permissions.map((permission) => (
                                <Grid
                                    key={permission.id}
                                    size={{ xs: 12, sm: 6 }}
                                >
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            px: 1.5,
                                            py: 0.5,
                                            borderRadius: 2,
                                            bgcolor: selectedPermissionIds.includes(
                                                permission.id
                                            )
                                                ? "#eef2ff"
                                                : "#f8fafc",
                                            border: "1px solid",
                                            borderColor:
                                                selectedPermissionIds.includes(
                                                    permission.id
                                                )
                                                    ? "#c7d2fe"
                                                    : "#e2e8f0",
                                            transition: "all 0.15s ease"
                                        }}
                                    >
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={selectedPermissionIds.includes(
                                                        permission.id
                                                    )}
                                                    onChange={() =>
                                                        togglePermission(
                                                            permission.id
                                                        )
                                                    }
                                                    disabled={isSuperAdmin}
                                                    size="small"
                                                />
                                            }
                                            label={
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontFamily:
                                                            "monospace",
                                                        fontWeight: 500
                                                    }}
                                                >
                                                    {permission.name}
                                                </Typography>
                                            }
                                            sx={{ m: 0, width: "100%" }}
                                        />
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2, mt: 4 }}>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={submitting}
                            fullWidth
                            sx={{ width: { sm: "auto" } }}
                        >
                            {submitting
                                ? "Saving..."
                                : isCreate
                                  ? "Create role"
                                  : "Save changes"}
                        </Button>
                        <Button
                            component={RouterLink}
                            to="/roles"
                            variant="outlined"
                            disabled={submitting}
                            fullWidth
                            sx={{ width: { sm: "auto" } }}
                        >
                            Cancel
                        </Button>
                    </Box>
                </Box>
            </FormCard>
        </Box>
    );
}
