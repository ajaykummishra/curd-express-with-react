import {
    Box,
    Paper,
    Typography
} from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";

export default function AuthLayout({ title, subtitle, children }) {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                bgcolor: "#f1f5f9"
            }}
        >
            <Box
                sx={{
                    display: { xs: "none", md: "flex" },
                    flex: 1,
                    flexDirection: "column",
                    justifyContent: "center",
                    px: 8,
                    background:
                        "linear-gradient(145deg, #312e81 0%, #4338ca 40%, #6366f1 100%)",
                    color: "#fff",
                    position: "relative",
                    overflow: "hidden"
                }}
            >
                <Box
                    sx={{
                        position: "absolute",
                        top: -80,
                        right: -80,
                        width: 320,
                        height: 320,
                        borderRadius: "50%",
                        bgcolor: "rgba(255,255,255,0.06)"
                    }}
                />
                <Box
                    sx={{
                        position: "absolute",
                        bottom: -60,
                        left: -60,
                        width: 240,
                        height: 240,
                        borderRadius: "50%",
                        bgcolor: "rgba(255,255,255,0.04)"
                    }}
                />

                <Box sx={{ position: "relative", maxWidth: 420 }}>
                    <Box
                        sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 52,
                            height: 52,
                            borderRadius: 2.5,
                            bgcolor: "rgba(255,255,255,0.15)",
                            mb: 3
                        }}
                    >
                        <ShieldOutlinedIcon sx={{ fontSize: 28 }} />
                    </Box>

                    <Typography
                        variant="h4"
                        sx={{ color: "#fff", mb: 2, lineHeight: 1.2 }}
                    >
                        Role-Based Access Control
                    </Typography>
                    <Typography
                        sx={{
                            color: "rgba(255,255,255,0.75)",
                            fontSize: "1.05rem",
                            lineHeight: 1.7
                        }}
                    >
                        Manage users, roles, and permissions from one
                        secure admin panel.
                    </Typography>
                </Box>
            </Box>

            <Box
                sx={{
                    flex: 1,
                    display: "flex",
                    alignItems: { xs: "flex-start", sm: "center" },
                    justifyContent: "center",
                    px: { xs: 1.5, sm: 4 },
                    py: { xs: 3, sm: 4 },
                    overflowY: "auto"
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        width: "100%",
                        maxWidth: 440,
                        p: { xs: 2.5, sm: 4 },
                        borderRadius: 3,
                        my: { xs: 0, sm: "auto" }
                    }}
                >
                    <Box
                        sx={{
                            display: { xs: "flex", md: "none" },
                            alignItems: "center",
                            gap: 1.5,
                            mb: 3
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                bgcolor: "#eef2ff",
                                color: "#6366f1"
                            }}
                        >
                            <ShieldOutlinedIcon />
                        </Box>
                        <Typography variant="h6">RBAC Admin</Typography>
                    </Box>

                    <Typography variant="h5" gutterBottom>
                        {title}
                    </Typography>

                    {subtitle && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 3 }}
                        >
                            {subtitle}
                        </Typography>
                    )}

                    {children}
                </Paper>
            </Box>
        </Box>
    );
}
