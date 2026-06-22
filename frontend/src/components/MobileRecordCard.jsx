import { Box, Paper, Typography } from "@mui/material";

export default function MobileRecordCard({
    title,
    subtitle,
    meta,
    chips,
    actions,
    sx = {}
}) {
    return (
        <Paper
            elevation={0}
            square
            sx={{
                p: 2,
                borderBottom: "1px solid #f1f5f9",
                borderRadius: 0,
                bgcolor: "#fff",
                ...sx
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 1.5
                }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        variant="subtitle2"
                        sx={{ color: "#0f172a", fontWeight: 600 }}
                    >
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                mt: 0.25,
                                wordBreak: "break-word"
                            }}
                        >
                            {subtitle}
                        </Typography>
                    )}
                    {meta && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.5 }}
                        >
                            {meta}
                        </Typography>
                    )}
                </Box>
                {actions}
            </Box>

            {chips?.length > 0 && (
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 0.75,
                        mt: 1.5
                    }}
                >
                    {chips}
                </Box>
            )}
        </Paper>
    );
}

export function MobileListContainer({ children }) {
    return (
        <Box sx={{ display: { xs: "block", md: "none" } }}>
            {children}
        </Box>
    );
}

export function DesktopTableContainer({ children }) {
    return (
        <Box sx={{ display: { xs: "none", md: "block" } }}>
            {children}
        </Box>
    );
}
