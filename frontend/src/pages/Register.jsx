import {
    Alert,
    Box,
    Button,
    InputAdornment,
    Link,
    TextField,
    Typography
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

export default function Register() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: ""
        }
    });

    const onSubmit = async ({ name, email, password }) => {
        setSubmitting(true);
        setError("");

        try {
            await api.post("/auth/register", {
                name,
                email,
                password
            });

            toast.success("Account created. Please sign in.");
            navigate("/login");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Registration failed. Please try again.";
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Create account"
            subtitle="Register to get started with RBAC Admin"
        >
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Box
                component="form"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <TextField
                    fullWidth
                    margin="normal"
                    label="Full name"
                    autoComplete="name"
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <PersonOutlinedIcon
                                    sx={{ color: "#94a3b8", fontSize: 20 }}
                                />
                            </InputAdornment>
                        )
                    }}
                    {...register("name", {
                        required: "Name is required",
                        minLength: {
                            value: 2,
                            message: "Name must be at least 2 characters"
                        }
                    })}
                />

                <TextField
                    fullWidth
                    margin="normal"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    error={Boolean(errors.email)}
                    helperText={errors.email?.message}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <EmailOutlinedIcon
                                    sx={{ color: "#94a3b8", fontSize: 20 }}
                                />
                            </InputAdornment>
                        )
                    }}
                    {...register("email", {
                        required: "Email is required",
                        pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: "Enter a valid email address"
                        }
                    })}
                />

                <TextField
                    fullWidth
                    margin="normal"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    error={Boolean(errors.password)}
                    helperText={errors.password?.message}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LockOutlinedIcon
                                    sx={{ color: "#94a3b8", fontSize: 20 }}
                                />
                            </InputAdornment>
                        )
                    }}
                    {...register("password", {
                        required: "Password is required",
                        minLength: {
                            value: 6,
                            message: "Password must be at least 6 characters"
                        }
                    })}
                />

                <TextField
                    fullWidth
                    margin="normal"
                    label="Confirm password"
                    type="password"
                    autoComplete="new-password"
                    error={Boolean(errors.confirmPassword)}
                    helperText={errors.confirmPassword?.message}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LockOutlinedIcon
                                    sx={{ color: "#94a3b8", fontSize: 20 }}
                                />
                            </InputAdornment>
                        )
                    }}
                    {...register("confirmPassword", {
                        required: "Please confirm your password",
                        validate: (value) =>
                            value === watch("password") ||
                            "Passwords do not match"
                    })}
                />

                <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={submitting}
                    sx={{ mt: 3, py: 1.4, fontSize: "0.95rem" }}
                >
                    {submitting ? "Creating account..." : "Create account"}
                </Button>

                <Typography
                    align="center"
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 3 }}
                >
                    Already have an account?{" "}
                    <Link
                        component={RouterLink}
                        to="/login"
                        underline="hover"
                        sx={{ color: "primary.main", fontWeight: 600 }}
                    >
                        Sign in
                    </Link>
                </Typography>
            </Box>
        </AuthLayout>
    );
}
