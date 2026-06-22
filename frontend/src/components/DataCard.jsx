import { Paper } from "@mui/material";

export default function DataCard({ children, sx = {} }) {
    return (
        <Paper
            elevation={0}
            sx={{
                borderRadius: 3,
                overflow: "hidden",
                ...sx
            }}
        >
            {children}
        </Paper>
    );
}
