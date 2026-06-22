import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormHelperText,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import DataCard from "../components/DataCard";
import PageBreadcrumb, { ListPageTitle } from "../components/PageBreadcrumb";
import PageLoader from "../components/PageLoader";
import api from "../services/api";
import { hasPermission, isSuperAdminUser } from "../utils/auth";

function formatDateTime(value) {
    if (!value) {
        return "—";
    }

    return new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function formatUserLabel(user) {
    if (!user) {
        return "—";
    }

    return user.name || user.email || "—";
}

export default function EditUser() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isCreate = !id;

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [roles, setRoles] = useState([]);
    const [auditInfo, setAuditInfo] = useState({
        userId: null,
        createdAt: null,
        updatedAt: null,
        createdBy: null,
        updatedBy: null
    });

    const {
        register,
        handleSubmit,
        reset,
        control,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirm_password: "",
            role_ids: [],
            status: "active",
            confirmed: true,
            send_credentials: false
        }
    });

    useEffect(() => {
        const requiredPermission = isCreate
            ? "user.create"
            : "user.update";

        if (!hasPermission(requiredPermission)) {
            navigate("/users", { replace: true });
            return;
        }

        loadData();
    }, [id, isCreate, navigate]);

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const rolesRes = await api.get("/roles/options");
            setRoles(rolesRes.data.data || []);

            if (isCreate) {
                setAuditInfo({
                    userId: null,
                    createdAt: null,
                    updatedAt: null,
                    createdBy: null,
                    updatedBy: null
                });
                reset({
                    name: "",
                    email: "",
                    password: "",
                    confirm_password: "",
                    role_ids: [],
                    status: "active",
                    confirmed: true,
                    send_credentials: false
                });
                return;
            }

            const userRes = await api.get(`/users/${id}`);
            const user = userRes.data.data;

            if (isSuperAdminUser(user)) {
                toast.error("Super Admin users cannot be edited");
                navigate("/users", { replace: true });
                return;
            }

            setAuditInfo({
                userId: user.id,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                createdBy: user.creator,
                updatedBy: user.updater
            });

            reset({
                name: user.name,
                email: user.email,
                password: "",
                confirm_password: "",
                role_ids: (user.roles || []).map((role) => role.id),
                status: user.status || "active",
                confirmed: Boolean(user.confirmed)
            });
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Failed to load user.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = async (values) => {
        setSubmitting(true);
        setError("");

        const payload = {
            name: values.name,
            role_ids: values.role_ids.map(Number),
            status: values.status,
            confirmed: values.confirmed
        };

        try {
            if (isCreate) {
                const res = await api.post("/users", {
                    ...payload,
                    email: values.email.trim(),
                    password: values.password,
                    confirm_password: values.confirm_password,
                    send_credentials: values.send_credentials
                });

                if (res.data.emailSent) {
                    toast.success("User created and credentials email sent");
                } else if (values.send_credentials) {
                    toast.warn(
                        "User created, but email was not sent (SMTP not configured)"
                    );
                } else {
                    toast.success("User created successfully");
                }
            } else {
                await api.put(`/users/${id}`, payload);
                toast.success("User updated successfully");
            }

            navigate("/users");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                `Failed to ${isCreate ? "create" : "update"} user.`;
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    const checkEmailAvailable = async (email) => {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return true;
        }

        try {
            const res = await api.get("/users/check-email", {
                params: { email: email.trim() }
            });

            return res.data.available || "Email already exists";
        } catch {
            return "Unable to validate email";
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    const selectedRoles = watch("role_ids") || [];

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                mx: { xs: -1.5, sm: -2.5, md: -4 },
                mb: { xs: -2, sm: -3, md: -4 },
                minHeight: {
                    xs: "calc(100vh - 56px - 16px)",
                    md: "calc(100vh - 32px)"
                }
            }}
        >
            <Box sx={{ px: { xs: 1.5, sm: 2.5, md: 4 }, pb: 2 }}>
                <PageBreadcrumb
                    items={[
                        { label: "Dashboard", path: "/" },
                        { label: "Users", path: "/users" },
                        { label: isCreate ? "Create Users" : "Edit User" }
                    ]}
                />

                <ListPageTitle
                    title={isCreate ? "Create Users" : `Edit User (#${auditInfo.userId ?? id})`}
                    subtitle={
                        isCreate
                            ? "Add a new user with roles and account settings"
                            : auditInfo.updatedAt
                              ? `Last updated: ${formatDateTime(auditInfo.updatedAt)}${auditInfo.updatedBy ? ` by ${formatUserLabel(auditInfo.updatedBy)}` : ""}`
                              : "Update user details, roles, and account status"
                    }
                    action={
                        <Button
                            component={RouterLink}
                            to="/users"
                            variant="outlined"
                            disabled={submitting}
                            sx={{ width: { xs: "100%", sm: "auto" } }}
                        >
                            Back to users
                        </Button>
                    }
                />
            </Box>

            <DataCard
                sx={{
                    flex: 1,
                    bgcolor: "#fff",
                    borderRadius: 0,
                    display: "flex",
                    flexDirection: "column"
                }}
            >
                <Box
                    component="form"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    sx={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        p: { xs: 2, sm: 3, md: 4 }
                    }}
                >
                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField
                                fullWidth
                                label="Full Name"
                                placeholder="Full Name"
                                error={Boolean(errors.name)}
                                helperText={errors.name?.message}
                                {...register("name", {
                                    required: "Full name is required",
                                    minLength: {
                                        value: 2,
                                        message:
                                            "Name must be at least 2 characters"
                                    }
                                })}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField
                                fullWidth
                                label="Email address"
                                placeholder="Email"
                                type="email"
                                disabled={!isCreate}
                                error={Boolean(errors.email)}
                                helperText={
                                    !isCreate
                                        ? "Email cannot be changed"
                                        : errors.email?.message
                                }
                                {...register("email", {
                                    required: isCreate
                                        ? "Email is required"
                                        : false,
                                    pattern: isCreate
                                        ? {
                                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                              message:
                                                  "Enter a valid email address"
                                          }
                                        : undefined,
                                    validate: isCreate
                                        ? checkEmailAvailable
                                        : undefined
                                })}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            <Controller
                                name="role_ids"
                                control={control}
                                rules={{
                                    validate: (value) =>
                                        value?.length > 0 ||
                                        "At least one role is required"
                                }}
                                render={({ field, fieldState }) => (
                                    <Autocomplete
                                        multiple
                                        options={roles}
                                        getOptionLabel={(option) =>
                                            option.name
                                        }
                                        isOptionEqualToValue={(option, value) =>
                                            option.id === value.id
                                        }
                                        value={roles.filter((role) =>
                                            field.value.includes(role.id)
                                        )}
                                        onChange={(_, selected) => {
                                            field.onChange(
                                                selected.map((role) => role.id)
                                            );
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Role"
                                                placeholder={
                                                    selectedRoles.length
                                                        ? ""
                                                        : "Select roles"
                                                }
                                                error={Boolean(fieldState.error)}
                                                helperText={
                                                    fieldState.error?.message
                                                }
                                            />
                                        )}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            <FormControl
                                fullWidth
                                error={Boolean(errors.status)}
                            >
                                <InputLabel id="status-label">Status</InputLabel>
                                <Controller
                                    name="status"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            {...field}
                                            labelId="status-label"
                                            label="Status"
                                        >
                                            <MenuItem value="active">
                                                Active
                                            </MenuItem>
                                            <MenuItem value="inactive">
                                                Inactive
                                            </MenuItem>
                                        </Select>
                                    )}
                                />
                                {errors.status && (
                                    <FormHelperText>
                                        {errors.status.message}
                                    </FormHelperText>
                                )}
                            </FormControl>
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            <FormControl
                                fullWidth
                                error={Boolean(errors.confirmed)}
                            >
                                <InputLabel id="confirmed-label">
                                    Confirm User
                                </InputLabel>
                                <Controller
                                    name="confirmed"
                                    control={control}
                                    render={({ field }) => (
                                        <Select
                                            {...field}
                                            labelId="confirmed-label"
                                            label="Confirm User"
                                            value={field.value ? "true" : "false"}
                                            onChange={(event) =>
                                                field.onChange(
                                                    event.target.value === "true"
                                                )
                                            }
                                        >
                                            <MenuItem value="true">
                                                Confirmed
                                            </MenuItem>
                                            <MenuItem value="false">
                                                Pending
                                            </MenuItem>
                                        </Select>
                                    )}
                                />
                                {errors.confirmed && (
                                    <FormHelperText>
                                        {errors.confirmed.message}
                                    </FormHelperText>
                                )}
                            </FormControl>
                        </Grid>

                        {!isCreate && (
                            <>
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="User ID"
                                        value={auditInfo.userId ?? id}
                                        disabled
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Created At"
                                        value={formatDateTime(auditInfo.createdAt)}
                                        disabled
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Last Updated"
                                        value={formatDateTime(auditInfo.updatedAt)}
                                        disabled
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Created By"
                                        value={formatUserLabel(auditInfo.createdBy)}
                                        disabled
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Updated By"
                                        value={formatUserLabel(auditInfo.updatedBy)}
                                        disabled
                                    />
                                </Grid>
                            </>
                        )}

                        {isCreate && (
                            <>
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Password"
                                        placeholder="Password"
                                        type="password"
                                        error={Boolean(errors.password)}
                                        helperText={errors.password?.message}
                                        {...register("password", {
                                            required: "Password is required",
                                            minLength: {
                                                value: 6,
                                                message:
                                                    "Password must be at least 6 characters"
                                            }
                                        })}
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, md: 6 }}>
                                    <TextField
                                        fullWidth
                                        label="Confirm Password"
                                        placeholder="Confirm Password"
                                        type="password"
                                        error={Boolean(errors.confirm_password)}
                                        helperText={
                                            errors.confirm_password?.message
                                        }
                                        {...register("confirm_password", {
                                            required:
                                                "Confirm password is required",
                                            validate: (value) =>
                                                value === watch("password") ||
                                                "Passwords do not match"
                                        })}
                                    />
                                </Grid>
                            </>
                        )}

                        {isCreate && (
                            <Grid size={{ xs: 12 }}>
                                <Controller
                                    name="send_credentials"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={field.value}
                                                    onChange={(event) =>
                                                        field.onChange(
                                                            event.target.checked
                                                        )
                                                    }
                                                />
                                            }
                                            label="Send email to user with login credentials"
                                        />
                                    )}
                                />
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    display="block"
                                    sx={{ ml: 4, mt: -0.5 }}
                                >
                                    Requires SMTP settings in backend .env
                                </Typography>
                            </Grid>
                        )}
                    </Grid>

                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            gap: 2,
                            mt: "auto",
                            pt: 4,
                            borderTop: "1px solid #e2e8f0"
                        }}
                    >
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={submitting}
                            sx={{ width: { xs: "100%", sm: "auto" }, minWidth: 120 }}
                        >
                            {submitting
                                ? "Saving..."
                                : isCreate
                                  ? "Create"
                                  : "Save changes"}
                        </Button>
                        <Button
                            component={RouterLink}
                            to="/users"
                            variant="outlined"
                            disabled={submitting}
                            sx={{ width: { xs: "100%", sm: "auto" } }}
                        >
                            Cancel
                        </Button>
                    </Box>
                </Box>
            </DataCard>
        </Box>
    );
}
