import {
    Alert,
    Box,
    Button,
    Chip,
    TextField,
    Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import FormCard from "../components/FormCard";
import PageHeader from "../components/PageHeader";
import PageLoader from "../components/PageLoader";
import api from "../services/api";
import { getStoredUser, setStoredUser } from "../utils/auth";

export default function Profile() {
    const [loading, setLoading] = useState(true);
    const [profileSubmitting, setProfileSubmitting] = useState(false);
    const [passwordSubmitting, setPasswordSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [profile, setProfile] = useState(null);

    const {
        register: registerProfile,
        handleSubmit: handleProfileSubmit,
        reset: resetProfile,
        formState: { errors: profileErrors }
    } = useForm({
        defaultValues: { name: "", email: "" }
    });

    const {
        register: registerPassword,
        handleSubmit: handlePasswordSubmit,
        reset: resetPassword,
        watch,
        formState: { errors: passwordErrors }
    } = useForm({
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        }
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        setLoading(true);
        setError("");

        try {
            const res = await api.get("/auth/profile");
            const data = res.data.data;
            setProfile(data);
            resetProfile({
                name: data.name,
                email: data.email
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load profile."
            );
        } finally {
            setLoading(false);
        }
    };

    const onProfileSubmit = async (values) => {
        setProfileSubmitting(true);
        setError("");

        try {
            const res = await api.put("/auth/profile", values);
            const updated = res.data.data;
            setProfile(updated);

            const stored = getStoredUser();
            setStoredUser({
                ...stored,
                name: updated.name,
                email: updated.email
            });

            toast.success("Profile updated successfully");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Failed to update profile.";
            setError(message);
        } finally {
            setProfileSubmitting(false);
        }
    };

    const onPasswordSubmit = async ({
        currentPassword,
        newPassword
    }) => {
        setPasswordSubmitting(true);
        setError("");

        try {
            await api.put("/auth/change-password", {
                currentPassword,
                newPassword
            });

            toast.success("Password changed successfully");
            resetPassword({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Failed to change password.";
            setError(message);
        } finally {
            setPasswordSubmitting(false);
        }
    };

    if (loading) {
        return <PageLoader />;
    }

    return (
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
            <PageHeader
                title="My Profile"
                subtitle="Update your account details and password"
            />

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <FormCard
                title="Account details"
                subtitle={
                    profile?.role?.name
                        ? `Signed in as ${profile.role.name}`
                        : undefined
                }
            >
                {profile?.role?.name && (
                    <Chip
                        label={profile.role.name}
                        size="small"
                        sx={{ mb: 2 }}
                    />
                )}

                <Box
                    component="form"
                    onSubmit={handleProfileSubmit(onProfileSubmit)}
                    noValidate
                >
                    <TextField
                        fullWidth
                        margin="normal"
                        label="Name"
                        error={Boolean(profileErrors.name)}
                        helperText={profileErrors.name?.message}
                        {...registerProfile("name", {
                            required: "Name is required",
                            minLength: {
                                value: 2,
                                message:
                                    "Name must be at least 2 characters"
                            }
                        })}
                    />

                    <TextField
                        fullWidth
                        margin="normal"
                        label="Email"
                        type="email"
                        error={Boolean(profileErrors.email)}
                        helperText={profileErrors.email?.message}
                        {...registerProfile("email", {
                            required: "Email is required",
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: "Enter a valid email address"
                            }
                        })}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={profileSubmitting}
                        sx={{ mt: 2 }}
                        fullWidth
                    >
                        {profileSubmitting
                            ? "Saving..."
                            : "Save profile"}
                    </Button>
                </Box>
            </FormCard>

            <FormCard
                title="Change password"
                subtitle="Use a strong password with at least 6 characters"
                maxWidth={560}
            >
                <Box
                    component="form"
                    onSubmit={handlePasswordSubmit(onPasswordSubmit)}
                    noValidate
                >
                    <TextField
                        fullWidth
                        margin="normal"
                        label="Current password"
                        type="password"
                        error={Boolean(passwordErrors.currentPassword)}
                        helperText={
                            passwordErrors.currentPassword?.message
                        }
                        {...registerPassword("currentPassword", {
                            required: "Current password is required"
                        })}
                    />

                    <TextField
                        fullWidth
                        margin="normal"
                        label="New password"
                        type="password"
                        error={Boolean(passwordErrors.newPassword)}
                        helperText={passwordErrors.newPassword?.message}
                        {...registerPassword("newPassword", {
                            required: "New password is required",
                            minLength: {
                                value: 6,
                                message:
                                    "Password must be at least 6 characters"
                            }
                        })}
                    />

                    <TextField
                        fullWidth
                        margin="normal"
                        label="Confirm new password"
                        type="password"
                        error={Boolean(passwordErrors.confirmPassword)}
                        helperText={
                            passwordErrors.confirmPassword?.message
                        }
                        {...registerPassword("confirmPassword", {
                            required: "Please confirm your password",
                            validate: (value) =>
                                value === watch("newPassword") ||
                                "Passwords do not match"
                        })}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={passwordSubmitting}
                        sx={{ mt: 2 }}
                        fullWidth
                    >
                        {passwordSubmitting
                            ? "Updating..."
                            : "Change password"}
                    </Button>
                </Box>
            </FormCard>
        </Box>
    );
}
