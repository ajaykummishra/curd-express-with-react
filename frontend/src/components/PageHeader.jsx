import { Box, Typography } from "@mui/material";

export default function PageHeader({ title, subtitle, action }) {
    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
                mb: 3
            }}
        >
            <Box sx={{ minWidth: 0 }}>
                <Typography
                    variant="h5"
                    sx={{
                        mb: subtitle ? 0.5 : 0,
                        fontSize: { xs: "1.25rem", sm: "1.5rem" }
                    }}
                >
                    {title}
                </Typography>
                {subtitle && (
                    <Typography variant="body2" color="text.secondary">
                        {subtitle}
                    </Typography>
                )}
            </Box>
            {action && (
                <Box
                    sx={{
                        width: { xs: "100%", sm: "auto" },
                        flexShrink: 0,
                        "& .MuiButton-root": {
                            width: { xs: "100%", sm: "auto" }
                        }
                    }}
                >
                    {action}
                </Box>
            )}
        </Box>
    );
}
