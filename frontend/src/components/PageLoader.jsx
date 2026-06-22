import { Box, CircularProgress } from "@mui/material";

export default function PageLoader() {
    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                py: 12
            }}
        >
            <CircularProgress size={36} thickness={4} />
        </Box>
    );
}
