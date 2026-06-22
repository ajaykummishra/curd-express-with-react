import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        mode: "light",
        primary: {
            main: "#6366f1",
            light: "#818cf8",
            dark: "#4f46e5",
            contrastText: "#ffffff"
        },
        secondary: {
            main: "#8b5cf6",
            light: "#a78bfa",
            dark: "#7c3aed"
        },
        background: {
            default: "#f1f5f9",
            paper: "#ffffff"
        },
        text: {
            primary: "#0f172a",
            secondary: "#64748b"
        },
        divider: "#e2e8f0",
        success: { main: "#10b981" },
        error: { main: "#ef4444" },
        warning: { main: "#f59e0b" },
        info: { main: "#3b82f6" }
    },
    typography: {
        fontFamily: '"Plus Jakarta Sans", "Segoe UI", sans-serif',
        h4: { fontWeight: 700, letterSpacing: "-0.02em" },
        h5: { fontWeight: 700, letterSpacing: "-0.02em" },
        h6: { fontWeight: 700, letterSpacing: "-0.01em" },
        subtitle1: { fontWeight: 600 },
        subtitle2: { fontWeight: 600 },
        button: { fontWeight: 600, textTransform: "none" }
    },
    shape: {
        borderRadius: 12
    },
    shadows: [
        "none",
        "0 1px 2px rgba(15, 23, 42, 0.04)",
        "0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)",
        "0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.04)",
        "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)",
        ...Array(20).fill("0 10px 15px -3px rgba(15, 23, 42, 0.08)")
    ],
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: "#f1f5f9"
                }
            }
        },
        MuiButton: {
            defaultProps: {
                disableElevation: true
            },
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    padding: "8px 18px"
                },
                contained: {
                    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                    "&:hover": {
                        background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
                    }
                },
                outlined: {
                    borderColor: "#cbd5e1",
                    color: "#334155",
                    "&:hover": {
                        borderColor: "#6366f1",
                        backgroundColor: "rgba(99, 102, 241, 0.04)"
                    }
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                variant: "outlined"
            },
            styleOverrides: {
                root: {
                    "& .MuiOutlinedInput-root": {
                        borderRadius: 10,
                        backgroundColor: "#f8fafc",
                        "& fieldset": {
                            borderColor: "#e2e8f0"
                        },
                        "&:hover fieldset": {
                            borderColor: "#cbd5e1"
                        },
                        "&.Mui-focused fieldset": {
                            borderColor: "#6366f1"
                        }
                    }
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: "none",
                    border: "1px solid #e2e8f0"
                },
                elevation1: {
                    boxShadow:
                        "0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)"
                }
            }
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 600,
                    color: "#64748b",
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0"
                },
                body: {
                    color: "#334155",
                    borderBottom: "1px solid #f1f5f9"
                }
            }
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    "&:last-child td": {
                        borderBottom: 0
                    },
                    "&:hover": {
                        backgroundColor: "#f8fafc"
                    }
                }
            }
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                    fontSize: "0.75rem"
                },
                filled: {
                    backgroundColor: "#eef2ff",
                    color: "#4338ca"
                }
            }
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: 10
                }
            }
        },
        MuiCheckbox: {
            styleOverrides: {
                root: {
                    color: "#94a3b8",
                    "&.Mui-checked": {
                        color: "#6366f1"
                    }
                }
            }
        }
    }
});

export default theme;
