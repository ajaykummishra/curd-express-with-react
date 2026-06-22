import { Paper, Typography } from "@mui/material";

export default function FormCard({ title, subtitle, children, maxWidth = 560 }) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2, sm: 4 },
                borderRadius: 3,
                maxWidth: { xs: "100%", sm: maxWidth }
            }}
        >
            {title && (
                <Typography
                    variant="h5"
                    gutterBottom
                    sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}
                >
                    {title}
                </Typography>
            )}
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
    );
}
