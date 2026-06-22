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
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "../components/AuthLayout";
import api from "../services/api";
import { setStoredUser } from "../utils/auth";

export default function Login() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues: {
            email: "",
            password: ""
        }
    });

    const onSubmit = async (values) => {
        setSubmitting(true);
        setError("");

        try {
            const res = await api.post("/auth/login", values);

            localStorage.setItem("token", res.data.token);
            setStoredUser(res.data.user);
            toast.success("Login successful");
            navigate("/");
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Login failed. Please try again.";
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to continue to your account"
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
                    autoComplete="current-password"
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

                <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={submitting}
                    sx={{ mt: 3, py: 1.4, fontSize: "0.95rem" }}
                >
                    {submitting ? "Signing in..." : "Sign in"}
                </Button>

                <Typography
                    align="center"
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 3 }}
                >
                    Don&apos;t have an account?{" "}
                    <Link
                        component={RouterLink}
                        to="/register"
                        underline="hover"
                        sx={{ color: "primary.main", fontWeight: 600 }}
                    >
                        Create one
                    </Link>
                </Typography>
            </Box>
        </AuthLayout>
    );
}
