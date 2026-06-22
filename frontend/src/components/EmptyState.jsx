import { Box, Typography } from "@mui/material";

export default function EmptyState({ icon, title, description }) {
    return (
        <Box
            sx={{
                py: 6,
                px: 3,
                textAlign: "center"
            }}
        >
            {icon && (
                <Box
                    sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        bgcolor: "#eef2ff",
                        color: "#6366f1",
                        mb: 2
                    }}
                >
                    {icon}
                </Box>
            )}
            <Typography variant="subtitle1" gutterBottom>
                {title}
            </Typography>
            {description && (
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            )}
        </Box>
    );
}
