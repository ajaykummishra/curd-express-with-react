import {
    Box,
    FormControl,
    MenuItem,
    Pagination,
    Select,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";

export default function TablePaginationBar({
    page,
    limit,
    total,
    totalPages,
    onPageChange,
    onLimitChange,
    limitOptions = [5, 10, 25, 50],
    showSummary = true,
    sx = {}
}) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const from = total === 0 ? 0 : (page - 1) * limit + 1;
    const to = Math.min(page * limit, total);

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: showSummary ? "column" : "row",
                gap: 1.5,
                px: showSummary ? { xs: 1.5, sm: 2 } : 0,
                py: showSummary ? 1.5 : 0,
                borderTop: showSummary ? "1px solid #e2e8f0" : "none",
                bgcolor: showSummary ? "#f8fafc" : "transparent",
                alignItems: showSummary ? "stretch" : "center",
                justifyContent: showSummary ? "flex-start" : "flex-end",
                ...sx
            }}
        >
            {showSummary && (
            <Typography
                variant="body2"
                color="text.secondary"
                align={isMobile ? "center" : "left"}
            >
                {total === 0
                    ? "No results"
                    : `Showing ${from}–${to} of ${total}`}
            </Typography>
            )}

            <Box
                sx={{
                    display: "flex",
                    flexDirection: isMobile ? "column" : "row",
                    alignItems: "center",
                    justifyContent: isMobile ? "center" : "flex-end",
                    gap: 1.5
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Rows
                    </Typography>
                    <FormControl size="small">
                        <Select
                            value={limit}
                            onChange={(e) =>
                                onLimitChange(Number(e.target.value))
                            }
                            sx={{
                                minWidth: 72,
                                bgcolor: "#fff",
                                "& .MuiOutlinedInput-notchedOutline": {
                                    borderColor: "#e2e8f0"
                                }
                            }}
                        >
                            {limitOptions.map((option) => (
                                <MenuItem key={option} value={option}>
                                    {option}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, value) => onPageChange(value)}
                    color="primary"
                    shape="rounded"
                    size={isMobile ? "small" : "medium"}
                    siblingCount={isMobile ? 0 : 1}
                    boundaryCount={isMobile ? 1 : 1}
                    showFirstButton={!isMobile}
                    showLastButton={!isMobile}
                />
            </Box>
        </Box>
    );
}
