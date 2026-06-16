import {
    Box,
    Paper,
    Typography
} from "@mui/material";

export default function AuthLayout({ title, subtitle, children }) {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                width: "100vw",
                marginLeft: "calc(50% - 50vw)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                px: 2,
                py: 4,
                background:
                    "linear-gradient(135deg, #f8f5ff 0%, #ffffff 50%, #f3f0ff 100%)"
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    width: "100%",
                    maxWidth: 420,
                    p: { xs: 3, sm: 4 },
                    borderRadius: 3
                }}
            >
                <Typography
                    variant="h5"
                    component="h1"
                    fontWeight={600}
                    gutterBottom
                >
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
    );
}
